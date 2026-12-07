"use client";
import { TIP_PCTS } from "@/config/payments";

export type Tip = { pct: string; other: string };

/** Tip in USD for the chosen option (same rule as the server: percent of the price, "other" capped at the price). */
export function tipUsd(priceUsd: number, t: Tip) {
  if (t.pct === "other") {
    const v = Number(t.other.replace(",", "."));
    return Number.isFinite(v) && v > 0 ? Math.min(Math.round(v * 100) / 100, priceUsd) : 0;
  }
  return Math.round(priceUsd * Number(t.pct)) / 100;
}

export default function TipPicker({ value, onChange, priceUsd }: { value: Tip; onChange: (t: Tip) => void; priceUsd: number }) {
  const opts = [...TIP_PCTS.map(String), "other"];
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Tip for the team <span className="font-normal text-ink/55">(optional)</span></legend>
      <div className="grid grid-cols-5 gap-1.5">
        {opts.map((o) => (
          <label key={o} className={`cursor-pointer rounded-sm border px-1 py-2 text-center text-sm transition ${value.pct === o ? "border-terracotta bg-terracotta/10" : "border-ink/15 hover:border-ink/40"}`}>
            <input type="radio" name="tip" value={o} checked={value.pct === o} onChange={() => onChange({ ...value, pct: o })} className="sr-only" />
            {o === "other" ? "Other" : o === "0" ? "No tip" : `${o}%`}
          </label>
        ))}
      </div>
      {value.pct === "other" && (
        <input
          aria-label="Tip amount in USD"
          inputMode="decimal"
          placeholder="Amount in USD"
          value={value.other}
          onChange={(e) => onChange({ ...value, other: e.target.value.replace(/[^\d.,]/g, "").slice(0, 8) })}
          className="mt-2 w-full rounded-sm border border-ink/20 bg-white px-4 py-2.5 outline-none focus:border-terracotta"
        />
      )}
      {value.pct !== "0" && priceUsd > 0 && <p className="mt-1.5 text-xs text-ink/55">Tip: ${tipUsd(priceUsd, value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD, 100% for the team.</p>}
    </fieldset>
  );
}
