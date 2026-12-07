// Minimal Resend client (https://resend.com/docs/api-reference/emails/send-email).
// RESEND_API_URL exists only so tests can point at a local mock.
type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string; idempotencyKey?: string };

export const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendEmail(m: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn(`RESEND_API_KEY not set, email skipped: ${m.subject}`);
    return;
  }
  // NOTIFY_FROM (EMAIL_FROM still accepted). If Resend refuses that sender (domain not verified), retry once with its
  // test sender, which only delivers to the Resend account owner.
  const SANDBOX = "Cabo Surprise <onboarding@resend.dev>";
  const senders = [...new Set([process.env.NOTIFY_FROM, process.env.EMAIL_FROM, SANDBOX].map((s) => s?.trim()).filter(Boolean) as string[])].slice(0, 2);
  const post = (from: string, i: number) =>
    fetch(`${process.env.RESEND_API_URL ?? "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // Stripe can deliver the same event twice; this makes the second send a no-op.
        ...(m.idempotencyKey ? { "Idempotency-Key": i ? `${m.idempotencyKey}-s${i}` : m.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from,
        to: m.to.split(",").map((t) => t.trim()).filter(Boolean),
        subject: m.subject,
        html: m.html,
        text: m.text,
        ...(m.replyTo ? { reply_to: m.replyTo } : {}),
      }),
    });
  let res = await post(senders[0], 0);
  if ((res.status === 403 || res.status === 422) && senders[1]) res = await post(senders[1], 1);
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
