import { NextResponse } from "next/server";
import { site } from "@/config/site";
import { CUSTOM_ID, customLimits, payableItems } from "@/config/payments";
import { depositFor, nightsBetween } from "@/lib/pricing";
import { createCheckout, emailTeamBooking, newRef, payMode, tipCents } from "@/lib/booking";

export const runtime = "nodejs";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "");
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const OFFLINE = "Online payments are not available right now. Please message us on WhatsApp.";

export async function POST(req: Request) {
  if (!payMode()) return fail(OFFLINE, 503);

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return fail("Invalid request.");
  }

  if (clean(b.company, 50)) return fail("Invalid request."); // honeypot

  const name = clean(b.name, 80);
  const email = clean(b.email, 120);
  const date = clean(b.date, 10);
  const venue = clean(b.venue, 120);
  const itemId = clean(b.item, 40);

  if (name.length < 2) return fail("Please enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please enter a valid email.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date().toISOString().slice(0, 10)) return fail("Please choose a future event date.");
  if (b.terms !== true) return fail("Please accept the Terms to continue.");

  // The amount never comes from the client: it is looked up and computed here.
  let cents: number;
  let full: boolean;
  let label: string;
  let meta: Record<string, string> = {};
  let description: string;
  let packageUsd: number | undefined;
  let depositPercent: number | undefined;
  const details: [string, string][] = [];
  if (itemId === CUSTOM_ID) {
    const amount = Number(b.amount);
    if (!Number.isFinite(amount) || amount < customLimits.min || amount > customLimits.max) {
      return fail(`Enter an amount between $${customLimits.min} and $${customLimits.max} USD.`);
    }
    cents = Math.round(amount * 100);
    full = true;
    label = "Custom quote";
    description = "Amount agreed on WhatsApp";
    meta = { service: label };
    details.push(["Date", date]);
  } else {
    const r = Number(process.env.MXN_PER_USD);
    const endDate = typeof b.endDate === "string" ? b.endDate.slice(0, 10) : "";
    const res = depositFor(itemId, b.guests, b.tier, Number.isFinite(r) && r > 0 ? r : null, nightsBetween(date, endDate), b.variant);
    if (!res.ok) return fail(res.error, res.status);
    const plan = res.plan;
    cents = plan.usdCents;
    full = plan.full;
    label = plan.name;
    packageUsd = plan.packageUsd;
    depositPercent = Number(plan.metadata.deposit_percent) || undefined;
    meta = { ...plan.metadata, event_date: date, ...(plan.nights ? { check_out: endDate } : {}) };
    description = `${plan.description}. ${plan.nights ? `Check-in ${date}, check-out ${endDate}` : `Event date ${date}`}`;
    details.push([plan.nights ? "Stay" : "Date", plan.nights ? `${date} to ${endDate} (${plan.nights} nights)` : date]);
    if (plan.guests) details.push(["Guests", String(plan.guests)]);
    if (meta.package) details.push(["Package", meta.package]);
    const chosen = Array.isArray(b.addons)
      ? (payableItems.find((p) => p.id === itemId)?.addons ?? []).filter((a) => (b.addons as unknown[]).includes(a.id)).map((a) => a.name)
      : [];
    if (chosen.length) {
      meta.addons = chosen.join(", ").slice(0, 480);
      details.push(["Add-ons requested (quote separately)", chosen.join(", ")]);
    }
    if (b.transport === true) {
      meta.transport = "requested";
      details.push(["Private transportation", "Requested (quote separately)"]);
    }
  }
  meta.event_date = date;
  meta.pay = full ? "full" : "deposit";

  const tip = full ? tipCents(cents, b.tip, b.tipUsd) : 0;
  const ref = newRef();
  const base = process.env.NODE_ENV === "production" ? site.url : new URL(req.url).origin;

  // 1. Email the booking first. If the team does not get it, the customer is not charged.
  const sent = await emailTeamBooking({
    ref, service: label, full, chargeCents: cents, tipCents: tip, packageUsd, depositPercent, details, name, email, venue: venue || undefined,
    page: clean(b.page, 200) || undefined,
  });
  if (!sent) return fail("We could not register your booking. You have not been charged. Please try again or message us on WhatsApp.", 502);

  // 2. Charge: reference, service and amounts only (no name, phone or hotel).
  try {
    const url = await createCheckout({
      ref,
      base,
      cancelPath: itemId === CUSTOM_ID ? "/deposit/" : `/deposit/?item=${encodeURIComponent(itemId)}`,
      service: { name: full ? label : `Deposit: ${label}`, description, cents },
      tipCents: tip,
      metadata: meta,
      intentDescription: full ? "booking" : "deposit",
    });
    if (!url) throw new Error("no url");
    return NextResponse.json({ url, ref });
  } catch (e) {
    console.error("stripe checkout error", e instanceof Error ? e.message : e);
    return fail(`We received your booking (${ref}) but could not open the payment. Please try again or message us on WhatsApp.`, 502);
  }
}
