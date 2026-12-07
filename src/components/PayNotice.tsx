import { merchantNotice, refundPromise } from "@/config/site";

/** Who charges and the refund promise, shown next to every Pay button. */
export default function PayNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`text-center text-xs leading-relaxed text-ink/55 ${className}`}>
      {refundPromise} Charged by {merchantNotice}. Secure card payment by Stripe; we never see your card details.
    </p>
  );
}
