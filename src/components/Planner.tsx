"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { fits, occasionChoices, pick, startingOffers } from "@/config/catalog";
import { useQuietWhileVisible } from "@/lib/quiet";
import OfferCard from "./OfferCard";
import WhatsAppLink from "./WhatsAppLink";

const MAX = 999;

// The hero and the panel share the first screen, so the choices and the button show without scrolling.
// Occasion + group size -> what fits and what it costs. Ads can open it preset: /?for=bachelorette
export default function Planner({ hero }: { hero: React.ReactNode }) {
  const [key, setKey] = useState("");
  const [guestsText, setGuestsText] = useState("2");
  const [touched, setTouched] = useState(false); // once the visitor sets a number, changing the occasion keeps it
  const panel = useRef<HTMLDivElement>(null);
  useQuietWhileVisible(panel);
  const choice = occasionChoices.find((c) => c.key === key);
  const guests = Number(guestsText) || 0;

  useEffect(() => {
    const preset = occasionChoices.find((c) => c.key === new URLSearchParams(window.location.search).get("for"));
    if (preset) {
      setKey(preset.key);
      setGuestsText(String(preset.guests));
    }
  }, []);

  const choose = (k: string) => {
    const next = occasionChoices.find((c) => c.key === k)!;
    setKey(k);
    if (!touched) setGuestsText(String(next.guests));
    window.gtag?.("event", "planner_occasion", { occasion: k, page_path: window.location.pathname });
  };
  const setGuests = (n: number) => {
    setTouched(true);
    setGuestsText(String(Math.max(1, Math.min(MAX, n))));
  };

  const all = pick(choice?.ids ?? startingOffers);
  const list = all.filter((o) => fits(o, guests));
  const people = `${guests} ${guests === 1 ? "guest" : "guests"}`;

  return (
    <>
      <div className="flex min-h-[min(calc(100svh-69px),860px)] flex-col pb-3">
        {hero}
        <div className="relative z-10 mx-auto -mt-8 w-full max-w-6xl px-3 sm:px-5">
          <div id="plan" ref={panel} className="rounded-xl bg-white p-4 shadow-[0_24px_60px_-24px_rgba(42,16,35,0.45)] md:flex md:items-end md:justify-between md:gap-5 md:p-5">
            <fieldset className="min-w-0">
              <legend className="font-display text-xl">What are you planning?</legend>
              <div className="mt-2.5 flex flex-wrap gap-2 lg:gap-1.5">
                {occasionChoices.map((c) => (
                  <label key={c.key} className={`flex min-h-[44px] cursor-pointer items-center rounded-lg border px-3 text-[15px] font-medium transition-colors focus-within:outline focus-within:outline-[3px] focus-within:outline-marigold ${key === c.key ? "border-ink bg-ink text-white" : "border-ink/25 hover:border-ink"}`}>
                    <input type="radio" name="occasion" value={c.key} checked={key === c.key} onChange={() => choose(c.key)} className="sr-only" />
                    {c.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-3 flex shrink-0 items-end gap-3 md:mt-0">
              <div>
                <label htmlFor="planner-guests" className="whitespace-nowrap font-display md:text-xl">How many people?</label>
                <div className="mt-1.5 flex items-center md:mt-2.5">
                  <button type="button" aria-label="Fewer people" onClick={() => setGuests(guests - 1)} disabled={guests <= 1} className="h-11 w-11 rounded-l-lg border border-ink/25 text-xl hover:border-ink disabled:opacity-40">−</button>
                  <input id="planner-guests" inputMode="numeric" value={guestsText} onChange={(e) => { setTouched(true); setGuestsText(e.target.value.replace(/\D/g, "").slice(0, 3)); }} onBlur={() => !guests && setGuestsText("2")} className="h-11 w-14 border-y border-ink/25 text-center text-lg font-semibold tabular-nums" />
                  <button type="button" aria-label="More people" onClick={() => setGuests(guests + 1)} className="h-11 w-11 rounded-r-lg border border-ink/25 text-xl hover:border-ink">+</button>
                </div>
              </div>
              <a href="#prices" className="btn-primary flex-1 whitespace-nowrap !min-h-[44px] !px-5 !py-2">See prices</a>
            </div>
          </div>
        </div>
      </div>

      <section id="prices" aria-label="Experiences and prices" className="section !pt-10 md:!pt-16">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2" aria-live="polite">
          <h2 className="h2">{choice ? `${choice.label === "Just for fun" ? "Just for fun" : `${choice.label} ideas`} for ${guests || 2}` : "What you can book"}</h2>
          <Link href="/packages/" className="btn-link">See all prices</Link>
        </div>
        {list.length > 0 ? (
          <div className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3">
            {list.map((o) => <OfferCard key={o.id} o={o} guests={guests || undefined} />)}
          </div>
        ) : null}
        {list.length < all.length && (
          <div className="mt-8 rounded-lg bg-mist p-5 md:flex md:items-center md:justify-between md:gap-8">
            <p className="max-w-xl">{list.length ? "Some experiences are for smaller groups, so we left them out." : key === "wedding" ? "Rancho McCoy holds up to 180 guests." : `Our team prepares the price for ${people}.`} Tell us your date and we will send you options.</p>
            <WhatsAppLink
              label={`planner_group_${key || "any"}`}
              message={`Hi, I'm planning ${choice ? `a ${choice.label.toLowerCase()}`.replace("a anniversary", "an anniversary").replace("a just for fun", "something fun") : "a celebration"} in Cabo for ${people} on [date]. What do you recommend?`}
              className="btn-ghost mt-4 shrink-0 md:mt-0"
            >
              Ask about {people}
            </WhatsAppLink>
          </div>
        )}
      </section>
    </>
  );
}
