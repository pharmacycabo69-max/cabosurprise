"use client";
import { useEffect, useRef, useState } from "react";
import { payableItems } from "@/config/payments";
import { tierLabels, usd } from "@/config/catalog";
import { policy, refundPromise } from "@/config/site";
import { useQuietWhileVisible } from "@/lib/quiet";
import DepositLink from "./DepositLink";
import TierPicker from "./TierPicker";
import WhatsAppLink from "./WhatsAppLink";

/** Price, options and the booking button. On phones a bar keeps price and button in reach after the box scrolls away. */
export default function BuyBox({ item, message, label, bar = true }: { item: string; message: string; label: string; bar?: boolean }) {
  const pay = payableItems.find((x) => x.id === item)!;
  const tiers = tierLabels(pay);
  const variants = pay.variants ?? [];
  const startTier = tiers.find((t) => pay.party.start <= t.guests);
  const [tier, setTier] = useState(startTier ? String(startTier.guests) : "");
  const [variant, setVariant] = useState((variants.find((v) => v.popular) ?? variants[0])?.id ?? "");
  const box = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    if (!bar || !actions.current) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting && e.boundingClientRect.top < window.innerHeight));
    io.observe(actions.current);
    return () => io.disconnect();
  }, [bar]);

  useQuietWhileVisible(box);

  const row = tiers.find((t) => String(t.guests) === tier);
  const v = variants.find((x) => x.id === variant);
  const price = row?.price ?? v?.price ?? pay.from;
  const unit = row ? `USD for ${row.label.replace(/^U/, "u")}` : `USD ${pay.unit ?? ""}`;
  const today = Math.round((price * pay.depositPercent) / 100);
  const cta = pay.full ? (pay.stay ? "Choose dates and book" : `Book for ${usd(price)}`) : `Hold my date for ${usd(today)}`;
  const preset = { guests: row ? (pay.party.start <= row.guests && row === startTier ? pay.party.start : row.guests) : undefined, variant: v?.id };
  // Large events start with a conversation; everything else can be booked straight away.
  const talkFirst = !pay.full;

  const book = (cls: string) => <DepositLink item={item} {...preset} className={cls}>{cta}</DepositLink>;
  const ask = (cls: string) => (
    <WhatsAppLink message={row && talkFirst ? message.replace("[number]", row.label.replace(/ guests$/, "").toLowerCase()) : message} label={`${label}_offer`} packageName={pay.name} className={cls}>
      {talkFirst ? "Check my date on WhatsApp" : "Ask on WhatsApp"}
    </WhatsAppLink>
  );

  return (
    <div ref={box}>
      <p className="font-display text-4xl tabular-nums md:text-5xl">{usd(price)}</p>
      <p className="mt-1 opacity-75">{unit}</p>

      <div className="mt-5">
        {tiers.length > 0 && <TierPicker legend="Your group" value={tier} onChange={setTier} rows={tiers.map((t) => ({ id: String(t.guests), label: t.label, price: t.price }))} />}
        {variants.length > 0 && <TierPicker legend="Your package" value={variant} onChange={setVariant} rows={variants.map((x) => ({ id: x.id, label: x.name, price: x.price, detail: x.includes.join(" · ") }))} />}
      </div>

      <div ref={actions} className="mt-5 grid gap-3">
        {talkFirst ? <>{ask("btn-primary w-full")}{book("btn-ghost w-full border-current text-inherit")}</> : <>{book("btn-primary w-full")}{ask("btn-ghost w-full")}</>}
      </div>
      <p className="mt-4 text-sm leading-relaxed opacity-75">
        {!pay.full && `The ${pay.depositPercent}% deposit holds your date. The balance is due ${pay.balanceDays} days before. `}
        Cancel more than {policy.refundDays} days before and we refund what you paid. {refundPromise}
      </p>

      {bar && (
        <div data-buybar={away ? "on" : "off"} className={`fixed inset-x-0 bottom-0 z-50 border-t border-ink/15 bg-white px-4 py-3 text-ink lg:hidden ${away ? "" : "hidden"}`}>
          <div className="flex items-center justify-between gap-4">
            <p className="leading-tight">
              <span className="font-display text-xl tabular-nums">{usd(price)}</span>
              <span className="block text-sm text-ink/70">{unit.replace("USD ", "")}</span>
            </p>
            {talkFirst ? (
              <WhatsAppLink message={message} label={`${label}_bar`} packageName={pay.name} className="btn-primary !px-5">Check my date</WhatsAppLink>
            ) : (
              <DepositLink item={item} {...preset} className="btn-primary !px-7">Book</DepositLink>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
