import Stripe from "stripe";
import { policy, site } from "@/config/site";
import { REF, SITE_TAG, usd } from "./booking";
import { sendEmail } from "./email";
import { customerEmail, failedEmail, ownerEmail, type DepositMail } from "./emailTemplates";

const mail = (s: Stripe.Checkout.Session): DepositMail => {
  const m = s.metadata ?? {};
  const num = (v?: string) => (v && Number.isFinite(Number(v)) ? Number(v) : undefined);
  return {
    // The name is never sent to Stripe; this is the name the customer typed on Stripe's own page, if any.
    name: s.customer_details?.name ?? m.customer_name ?? "",
    email: s.customer_details?.email ?? s.customer_email ?? "",
    paid: (s.amount_total ?? 0) / 100,
    tip: num(m.tip_usd),
    full: m.pay === "full",
    ref: m.ref,
    currency: (s.currency ?? "usd").toUpperCase(),
    service: m.service ?? "Deposit",
    date: m.event_date ?? "",
    endDate: m.check_out,
    nights: num(m.nights),
    guests: num(m.guests),
    packageUsd: num(m.package_price_usd),
    balanceDays: num(m.balance_days) ?? policy.balanceDays,
    addons: m.addons,
    transport: !!m.transport,
    venue: m.venue,
    extra: m,
    sessionId: s.id,
  };
};

const host = (u?: string | null) => {
  try {
    return new URL(u ?? "").hostname.toLowerCase();
  } catch {
    return "";
  }
};
const SITE_HOST = host(site.url).replace(/^www\./, "");

/**
 * True when a Checkout session belongs to this website. The Stripe account is shared with other businesses of the
 * group, and Stripe sends their events here too: those must never trigger Cabo Surprise emails.
 */
export function isOurs(s: Pick<Stripe.Checkout.Session, "metadata" | "success_url">) {
  if (s.metadata?.site === SITE_TAG) return true;
  // Sessions created before the site tag existed: identified by their return URL.
  const h = host(s.success_url);
  return !!SITE_HOST && (h === SITE_HOST || h.endsWith(`.${SITE_HOST}`));
}

/** Called once Stripe confirms a deposit was paid: logs it, alerts the owner, and confirms to the customer. */
export async function onDepositPaid(s: Stripe.Checkout.Session) {
  const d = mail(s);
  console.log(JSON.stringify({ event: "payment_received", session: s.id, ref: d.ref, amount: d.paid, currency: d.currency, service: d.service }));

  const owner = process.env.NOTIFY_EMAIL;
  const jobs: Promise<void>[] = [];

  if (owner) {
    const o = ownerEmail(d);
    jobs.push(
      sendEmail({
        to: owner,
        replyTo: d.email || undefined,
        subject: `${d.full ? "Payment" : "Deposit"} received${d.ref ? ` ${d.ref}` : ""}: ${d.currency} ${d.paid.toLocaleString("en-US", { minimumFractionDigits: 2 })} · ${d.service}${d.date ? ` · ${d.date}` : ""}`,
        idempotencyKey: `deposit-paid-owner-${s.id}`,
        html: o.html,
        text: o.text,
      }),
    );
  }

  if (d.email) {
    const c = customerEmail(d);
    jobs.push(
      sendEmail({
        to: d.email,
        replyTo: owner || undefined,
        subject: `${d.full ? "Booking paid" : "Deposit received"} | Cabo Surprise`,
        idempotencyKey: `deposit-paid-customer-${s.id}`,
        html: c.html,
        text: c.text,
      }),
    );
  }

  // If an email fails the webhook returns 500 and Stripe retries; idempotency keys prevent duplicates.
  await Promise.all(jobs);
}

export async function onDepositFailed(s: Stripe.Checkout.Session) {
  const d = mail(s);
  console.warn(JSON.stringify({ event: "payment_failed", session: s.id, ref: d.ref, service: d.service }));
  const owner = process.env.NOTIFY_EMAIL;
  if (!owner) return;
  const f = failedEmail(d);
  await sendEmail({
    to: owner,
    subject: `Payment failed${d.ref ? ` ${d.ref}` : ""}: ${d.service}${d.date ? ` · ${d.date}` : ""}`,
    idempotencyKey: `deposit-failed-owner-${s.id}`,
    html: f.html,
    text: f.text,
  });
}

/** charge.refunded: tells the owner, only for charges of this website. */
export async function onRefund(charge: Stripe.Charge, eventId: string) {
  let m = charge.metadata ?? {};
  if (m.site !== SITE_TAG && typeof charge.payment_intent === "string" && process.env.STRIPE_SECRET_KEY) {
    // Charges do not always carry the metadata: read it from the PaymentIntent.
    const pi = await new Stripe(process.env.STRIPE_SECRET_KEY).paymentIntents.retrieve(charge.payment_intent);
    m = pi.metadata ?? {};
  }
  if (m.site !== SITE_TAG) return "ignored: refund of another site";
  const owner = process.env.NOTIFY_EMAIL;
  if (!owner) return "no NOTIFY_EMAIL";
  const ref = REF.test(m.ref ?? "") ? m.ref : "";
  const text = [
    `Refund${ref ? ` for booking ${ref}` : ""}`,
    `Refunded: ${usd(charge.amount_refunded)} of ${usd(charge.amount)}`,
    `Stripe: https://dashboard.stripe.com/payments/${typeof charge.payment_intent === "string" ? charge.payment_intent : charge.id}`,
    "Next: confirm the refund with the customer.",
  ].join("\n");
  await sendEmail({
    to: owner,
    subject: `Refund${ref ? ` ${ref}` : ""}: ${usd(charge.amount_refunded)} | Cabo Surprise`,
    idempotencyKey: `cs-refund-${eventId}`,
    html: `<pre style="font-family:Helvetica,Arial,sans-serif;font-size:15px">${text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</pre>`,
    text,
  });
  return "refund emailed";
}
