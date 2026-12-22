"use client";
import Link from "next/link";
import { fits, priceFor, usd, type Offer } from "@/config/catalog";
import { trackPackage } from "@/lib/whatsapp";
import DepositLink from "./DepositLink";
import Photo from "./Photo";

// Photo beside the text on phones (short rows, easy to compare), above it from sm up.
export default function OfferCard({ o, guests, linked = true }: { o: Offer; guests?: number; /** false on the page the card would link to. */ linked?: boolean }) {
  const price = priceFor(o.pay, guests);
  const preset = guests && o.pay.tiers && guests >= o.pay.party.min && fits(o, guests) ? guests : undefined;
  return (
    <article id={o.id} className="relative grid grid-cols-[116px_1fr] gap-4 border-b border-ink/10 pb-5 sm:flex sm:flex-col sm:gap-0 sm:border-0 sm:pb-0">
      <Photo src={o.photo} alt="" position={o.photoPosition} className="h-full min-h-[150px] rounded-lg sm:aspect-[4/3] sm:h-auto sm:min-h-0" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 116px" />
      <div className="flex flex-1 flex-col sm:pt-4">
        <h3 className="font-display text-lg leading-tight sm:text-[1.4rem]">
          {linked ? (
            <Link href={o.href} onClick={() => trackPackage(o.name)} className="transition-colors after:absolute after:inset-0 hover:text-scarlet">{o.name}</Link>
          ) : o.name}
        </h3>
        <p className="mt-1.5 text-[15px] leading-snug text-ink/75 sm:mt-2">{o.blurb}</p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pt-3">
          <p className="leading-tight">
            <span className="font-display text-xl tabular-nums">{price.exact ? "" : "From "}{usd(price.amount)}</span>
            {price.note && <span className="block text-sm text-ink/65">{price.note}</span>}
          </p>
          <DepositLink item={o.id} guests={preset} className="btn-primary relative z-10 !min-h-[44px] !px-5 !py-2">
            {o.pay.full ? "Book" : "Hold my date"}
          </DepositLink>
        </div>
      </div>
    </article>
  );
}
