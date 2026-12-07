// Payment flow tests with local mocks for Resend and Stripe (no network, no real keys).
// Run: npm test
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

type Call = { url: string; body: string };
const calls: Call[] = [];
let resendStatus = 200;
let server: Server;

before(async () => {
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      calls.push({ url: req.url ?? "", body });
      if (req.url?.startsWith("/emails")) {
        res.writeHead(resendStatus, { "Content-Type": "application/json" });
        res.end(JSON.stringify(resendStatus === 200 ? { id: "e_1" } : { message: "fail" }));
      } else if (req.url?.startsWith("/v1/checkout/sessions")) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ id: "cs_test_1", object: "checkout.session", url: "https://checkout.stripe.com/c/pay/cs_test_1" }));
      } else {
        res.writeHead(404).end("{}");
      }
    });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  Object.assign(process.env, {
    STRIPE_SECRET_KEY: "sk_test_x",
    RESEND_API_KEY: "re_x",
    NOTIFY_EMAIL: "team@example.com",
    NOTIFY_FROM: "Cabo Surprise <bookings@example.com>",
    RESEND_API_URL: base,
    STRIPE_API_BASE: base,
  });
});
after(() => server.close());

const future = new Date(Date.now() + 40 * 86400000).toISOString().slice(0, 10);
const booking = { name: "QA Person", email: "qa@example.com", date: future, venue: "Villa Test", terms: true, guests: 2 };
const post = async (body: object) => {
  const { POST } = await import("../src/app/api/checkout/route");
  const r = await POST(new Request("http://localhost/api/checkout/", { method: "POST", body: JSON.stringify(body) }));
  return { status: r.status, body: await r.json() };
};
const stripeCalls = () => calls.filter((c) => c.url.startsWith("/v1/checkout/sessions"));
const emailCalls = () => calls.filter((c) => c.url.startsWith("/emails"));

test("tip: listed percents, other capped at the price, junk = 0", async () => {
  const { tipCents } = await import("../src/lib/booking");
  assert.equal(tipCents(19000, "15"), 2850);
  assert.equal(tipCents(19000, "0"), 0);
  assert.equal(tipCents(19000, "50"), 0);
  assert.equal(tipCents(19000, "other", "20"), 2000);
  assert.equal(tipCents(19000, "other", "99999"), 19000);
  assert.equal(tipCents(19000, "other", "abc"), 0);
});

test("pay mode: needs Resend; test key on; live needs the merchant notice", async () => {
  const { payMode } = await import("../src/lib/booking");
  assert.equal(payMode({ STRIPE_SECRET_KEY: "sk_test_1" }), null, "no Resend, no charges");
  assert.equal(payMode({ STRIPE_SECRET_KEY: "sk_test_1", RESEND_API_KEY: "re" }), "test");
  assert.equal(payMode({ STRIPE_SECRET_KEY: "sk_live_1", RESEND_API_KEY: "re" }), "live");
  assert.equal(payMode({ RESEND_API_KEY: "re" }), null);
});

test("packages are paid in full; the wedding reception keeps its 50% deposit", async () => {
  const { payableItems } = await import("../src/config/payments");
  const welcome = payableItems.find((p) => p.id === "welcome")!;
  assert.equal(welcome.full, true);
  assert.equal(welcome.deposit, welcome.from);
  const wedding = payableItems.find((p) => p.id === "ranch-wedding-reception")!;
  assert.equal(wedding.full, false);
  assert.equal(wedding.depositPercent, 50);
});

test("booking: email first, then Stripe with 100% + 15% tip and no name, email or hotel", async () => {
  calls.length = 0;
  resendStatus = 200;
  const r = await post({ ...booking, item: "welcome", tip: "15" });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.match(r.body.ref, /^CS-\d{6}-[0-9A-Z]{6}$/);
  const first = calls.findIndex((c) => c.url.startsWith("/emails"));
  const stripe = calls.findIndex((c) => c.url.startsWith("/v1/checkout/sessions"));
  assert.ok(first >= 0 && stripe > first, "email before Stripe");
  const mail = JSON.parse(emailCalls()[0].body);
  assert.deepEqual(mail.to, ["team@example.com"]);
  assert.match(mail.text, /QA Person/);
  assert.match(mail.text, /Villa Test/);
  const form = decodeURIComponent(stripeCalls()[0].body);
  assert.ok(!/QA Person|qa@example\.com|Villa Test/.test(form), "no personal data to Stripe");
  assert.match(form, /line_items\[0\]\[price_data\]\[unit_amount\]=19000/);
  assert.match(form, /line_items\[1\]\[price_data\]\[unit_amount\]=2850/);
  assert.match(form, /metadata\[site\]=cabosurprise/);
  assert.match(form, /metadata\[pay\]=full/);
  assert.match(form, /Charged by Cabo Surprise/);
});

test("booking: if the email fails, Stripe is never called", async () => {
  calls.length = 0;
  resendStatus = 500;
  const r = await post({ ...booking, item: "welcome", tip: "15" });
  assert.equal(r.status, 502);
  assert.equal(stripeCalls().length, 0);
  resendStatus = 200;
});

test("wedding reception: 50% deposit, no tip line", async () => {
  calls.length = 0;
  const r = await post({ ...booking, item: "ranch-wedding-reception", guests: 40, tip: "20" });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const form = decodeURIComponent(stripeCalls()[0].body);
  assert.match(form, /line_items\[0\]\[price_data\]\[unit_amount\]=475000/, "50% of $9,500");
  assert.ok(!/line_items\[1\]/.test(form));
  assert.match(form, /metadata\[pay\]=deposit/);
});

test("webhook filter: only Cabo Surprise sessions", async () => {
  const { isOurs } = await import("../src/lib/deposits");
  assert.equal(isOurs({ metadata: { site: "cabosurprise" }, success_url: null }), true);
  assert.equal(isOurs({ metadata: {}, success_url: "https://www.cabosurprise.com/deposit/success/?session_id=x" }), true, "older sessions");
  assert.equal(isOurs({ metadata: { site: "pharmacydoctors" }, success_url: "https://www.pharmacydoctors.com/book/" }), false);
  assert.equal(isOurs({ metadata: {}, success_url: "https://cabowalkinclinic.com/pay/" }), false);
});
