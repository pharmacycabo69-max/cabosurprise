"use client";
import { useId } from "react";
import { usd } from "@/config/catalog";

/** One selectable row per price. Used for group sizes and for named packages. */
export default function TierPicker({ legend, rows, value, onChange }: {
  legend: string;
  rows: { id: string; label: string; price: number; detail?: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  const name = useId(); // the box is rendered twice (phone and desktop), so a fixed name would link both groups
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="divide-y divide-ink/10 overflow-hidden rounded-lg border border-ink/20 bg-white text-ink">
        {rows.map((r) => (
          <label key={r.id} className={`block cursor-pointer px-4 py-3 transition-colors focus-within:outline focus-within:outline-[3px] focus-within:-outline-offset-[3px] focus-within:outline-marigold ${value === r.id ? "bg-marigold/25" : "hover:bg-mist"}`}>
            <span className="flex items-center gap-3">
              <input type="radio" name={name} value={r.id} checked={value === r.id} onChange={() => onChange(r.id)} className="h-4 w-4 shrink-0 accent-scarlet" />
              <span className="flex-1">{r.label}</span>
              <span className="font-semibold tabular-nums">{usd(r.price)}</span>
            </span>
            {r.detail && <span className="mt-1 block pl-7 text-sm text-ink/70">{r.detail}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
