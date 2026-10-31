"use client";
import { useState } from "react";
import { PRESETS } from "@/lib/menu";
import { priceUnits } from "@/lib/pricing";
import { PRESET_COMPOSITION, priceThali } from "@/lib/thali";
import { BulkPrice } from "./BulkPrice";

export function SavingsDemo() {
  const [n, setN] = useState(10);
  const veg = PRESETS.find((p) => p.diet === "veg")!;
  const tp = priceThali(PRESET_COMPOSITION[veg.id], veg.id);
  const p = priceUnits(tp.base, tp.unitOnline, n);
  const pct = ((n - 5) / (150 - 5)) * 100;
  return (
    <div className="rounded-[32px] bg-white text-ink p-6 md:p-10">
      <p className="font-bold">{veg.displayName}</p>
      <p className="display text-7xl md:text-8xl num mt-2">{n} <span className="text-3xl">plates</span></p>
      <input
        type="range" min={5} max={150} value={n} onChange={(e) => setN(+e.target.value)}
        aria-label="Number of plates" aria-valuetext={`${n} plates`}
        className="budget-range w-full mt-4 [&::-webkit-slider-runnable-track]:!bg-[linear-gradient(to_right,#E83036_var(--p),rgba(20,20,20,.12)_var(--p))]"
        style={{ ["--p" as string]: `${pct}%` }}
      />
      <div className="mt-8">
        <BulkPrice mode="thali" units={n} unitOnline={p.unitOnline} unitFinal={p.unitFinal} tier={p.tier} capped={p.capped} unitWord="plate" />
      </div>
    </div>
  );
}
