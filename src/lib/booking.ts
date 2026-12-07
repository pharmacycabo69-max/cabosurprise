// Direct-payment booking (same model as RMC, CMC, Walk-In, CVU and PharmacyDoctors):
//  1. The full booking is emailed to the team through Resend. If Resend does not accept it, nothing is charged.
//  2. Then Stripe Checkout charges the package (100%, or the wedding/venue deposit) plus the optional tip.
//  3. Stripe only receives the booking reference, the service and the amounts: never the customer's name or phone.
import Stripe from "stripe";
import { merchantNotice, refundPromise, site } from "@/config/site";
import { TIP_PCTS } from "@/config/payments";
import { esc, sendEmail } from "./email";

/** Tag on every Checkout session and PaymentIntent of this site. The Stripe account is shared with other businesses. */
export const SITE_TAG = "cabosurprise";

/** Booking reference: CS-YYMMDD-XXXXXX. */
export const REF = /^CS-\d{6}-[0-9A-HJKMNP-TV-Z]{6}$/;
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export function newRef(now = new Date()) {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `CS-${now.toISOString().slice(2, 10).replace(/-/g, "")}-${Array.from(bytes, (b) => ALPHABET[b % 32]).join("")}`;
}

/** Tip in cents: a listed percent of the price, or "other" (USD) capped at the price. Anything else is 0. */
export function tipCents(priceCents: number, tip: unknown, tipUsd?: unknown) {
  if (tip === "other") {
    const usd = Number(String(tipUsd ?? "").replace(",", "."));
    if (!Number.isFinite(usd) || usd <= 0) return 0;
    return Math.min(Math.round(usd * 100), priceCents);
  }
  const pct = Number(tip);
  if (!(TIP_PCTS as readonly number[]).includes(pct)) return 0;
  return Math.round((priceCents * pct) / 100);
}

/** "test", "live" or null. Live charges need the merchant notice; every charge needs Resend (email before charging). */
export function payMode(env: Record<string, string | undefined> = process.env): "test" | "live" | null {
  if (!env.RESEND_API_KEY) return null;
  const key = env.STRIPE_SECRET_KEY ?? "";
  if (/^(sk|rk)_test_/.test(key)) return "test";
  if (/^(sk|rk)_live_/.test(key) && merchantNotice.trim()) return "live";
  return null;
}

export const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;

export type TeamBooking = {
  ref: string;
  service: string;
  full: boolean;
  /** What Stripe will charge for the service (package or deposit), in cents. */
  chargeCents: number;
  tipCents: number;
  /** Package price in USD when known. */
  packageUsd?: number;
  depositPercent?: number;
  details: [string, string][];
  name: string;
  email: string;
  venue?: string;
  page?: string;
};

/** The booking email to the team: everything needed to serve it. It goes only to NOTIFY_EMAIL, never to Stripe. */
export function teamBookingEmail(b: TeamBooking) {
  const total = b.chargeCents + b.tipCents;
  const rows: [string, string][] = [
    ["Reference", b.ref],
    ["Experience", b.service],
    ...b.details,
    ["Customer", b.name],
    ["Email", b.email],
    ...(b.venue ? ([["Hotel or villa", b.venue]] as [string, string][]) : []),
    [b.full ? "Package (paid in full)" : `Deposit (${b.depositPercent ?? ""}%)`, usd(b.chargeCents)],
    ...(b.full ? ([["Tip", usd(b.tipCents)]] as [string, string][]) : []),
    ["Sent to Stripe", usd(total)],
    ...(b.packageUsd && !b.full ? ([["Package price", usd(b.packageUsd * 100)]] as [string, string][]) : []),
  ];
  const subject = `Cabo Surprise · New booking ${b.ref} · ${b.service}`;
  const note = `The customer was sent to Stripe for ${usd(total)}. A "Payment received" email with the same reference arrives when it is charged. If it never arrives, the customer did not pay: contact them.`;
  const text = [...rows.map(([k, v]) => `${k}: ${v}`), "", note, b.page ? `Page: ${b.page}` : ""].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
  const html = `<div style="font-family:Helvetica,Arial,sans-serif;font-size:15px;color:#2B2420"><h2 style="font-family:Georgia,serif;font-weight:400">New booking ${esc(b.ref)}</h2><table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#7a6f68">${esc(k)}</td><td><strong>${esc(v)}</strong></td></tr>`)
    .join("")}</table><p>${esc(note)}</p></div>`;
  return { subject, text, html };
}

/** Sends the booking to the team. True only if Resend accepted it: the customer is charged only then. */
export async function emailTeamBooking(b: TeamBooking) {
  const to = process.env.NOTIFY_EMAIL;
  if (!process.env.RESEND_API_KEY || !to) return false;
  const m = teamBookingEmail(b);
  try {
    await sendEmail({ to, replyTo: b.email, subject: m.subject, html: m.html, text: m.text, idempotencyKey: `cs-book-${b.ref}` });
    return true;
  } catch (e) {
    console.error("booking email failed", e instanceof Error ? e.message.replace(/[^\s@]+@[^\s@]+/g, "[email]") : "unknown");
    return false;
  }
}

type Line = { name: string; description?: string; cents: number };

/** Creates the Checkout session: reference, service and amounts only. The tip is its own line. */
export async function createCheckout(opts: {
  ref: string;
  base: string;
  cancelPath: string;
  service: Line;
  tipCents: number;
  metadata: Record<string, string>;
  intentDescription: string;
}) {
  // STRIPE_API_BASE: local tests only (never on Vercel), to point the SDK at a mock on this machine.
  const mock = !process.env.VERCEL && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(process.env.STRIPE_API_BASE ?? "") ? new URL(process.env.STRIPE_API_BASE!) : null;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, mock ? { host: mock.hostname, port: Number(mock.port), protocol: "http" } : undefined);
  const metadata = { ...opts.metadata, site: SITE_TAG, ref: opts.ref, tip_usd: (opts.tipCents / 100).toFixed(2) };
  const line = (l: Line) => ({
    quantity: 1,
    price_data: { currency: "usd", unit_amount: l.cents, product_data: { name: l.name, ...(l.description ? { description: l.description.slice(0, 500) } : {}) } },
  });
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    submit_type: "pay",
    locale: "en",
    client_reference_id: opts.ref,
    custom_text: { submit: { message: `Charged by ${merchantNotice}. ${refundPromise} Booking ${opts.ref}.` } },
    line_items: [line(opts.service), ...(opts.tipCents > 0 ? [line({ name: "Tip for the team (optional)", cents: opts.tipCents })] : [])],
    metadata,
    payment_intent_data: { description: `${site.name} ${opts.intentDescription} ${opts.ref}`, metadata: { site: SITE_TAG, ref: opts.ref } },
    success_url: `${opts.base}/deposit/success/?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${opts.base}${opts.cancelPath}`,
  });
  return session.url;
}
