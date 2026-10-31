"use client";
import { useEffect, useRef } from "react";
import { inr, nextTier, TIERS_BY_MODE, type Mode, type Tier } from "@/lib/pricing";
import { Odometer, burstConfetti } from "./ui";

/**
 * The threshold moment: crossing a bulk tier strikes the small-order price
 * and lifts the tier price in on a yellow block. The struck price is the real
 * small-order online price for the same unit. No invented MRP.
 */
export function BulkPrice({
  mode, units, unitOnline, unitFinal, tier, capped, unitWord,
}: { mode: Mode; units: number; unitOnline: number; unitFinal: number; tier: Tier; capped: boolean; unitWord: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(tier.min_units);
  useEffect(() => {
    if (tier.min_units > prev.current && tier.flat_off_per_unit > 0) burstConfetti(ref.current);
    prev.current = tier.min_units;
  }, [tier.min_units, tier.flat_off_per_unit]);
  const discounted = unitFinal < unitOnline;
  const nt = nextTier(units, mode);
  const tiers = TIERS_BY_MODE[mode].filter((t) => t.flat_off_per_unit > 0);
  const maxMark = tiers[tiers.length - 1].min_units * 1.15;
  return (
    <div ref={ref}>
      <div className="flex items-end gap-3 flex-wrap">
        <span className={`display text-3xl md:text-4xl num ${discounted ? "text-mute" : ""}`}>
          <span className="strike" style={{ ["--s" as string]: discounted ? 1 : 0 }}>
            {inr(unitOnline)}
          </span>
        </span>
        {discounted && (
          <span key={tier.label} className="pop pulse-y inline-flex items-baseline gap-2 bg-yellow text-ink rounded-2xl px-3 py-1.5">
            <Odometer value={unitFinal} prefix="₹" className="display text-4xl md:text-5xl" />
          </span>
        )}
        <span className="text-mute font-semibold pb-1">/ {unitWord}</span>
      </div>
      {discounted ? (
        <p className="mt-2 font-semibold">
          <span className="bg-ink text-yellow rounded-full px-2.5 py-0.5 text-sm mr-2">{tier.label} price</span>
          {inr(unitOnline - unitFinal)} off every {unitWord}
          {capped && <span className="text-mute font-normal"> (the most we can take off this {unitWord})</span>}
        </p>
      ) : (
        <p className="mt-2 text-mute">Flat bulk savings start at {tiers[0].min_units} {unitWord}s.</p>
      )}
      {/* Tier track */}
      <div className="mt-5" aria-hidden="true">
        <div className="relative h-3 rounded-full bg-ink/10">
          <div className="absolute inset-y-0 left-0 rounded-full bg-red transition-[width] duration-500" style={{ width: `${Math.min(100, (units / maxMark) * 100)}%` }} />
          {tiers.map((t) => (
            <span key={t.min_units} className="absolute top-1/2 -translate-y-1/2 w-1 h-5 bg-ink rounded" style={{ left: `${(t.min_units / maxMark) * 100}%` }} />
          ))}
        </div>
        <div className="relative h-10 mt-1 text-xs font-semibold">
          {tiers.map((t) => (
            <span key={t.min_units} className={`absolute -translate-x-1/2 text-center leading-tight ${units >= t.min_units ? "text-ink" : "text-mute"}`} style={{ left: `${(t.min_units / maxMark) * 100}%` }}>
              {t.min_units}+<br />−₹{t.flat_off_per_unit}
            </span>
          ))}
        </div>
      </div>
      {nt && (
        <p className="text-sm font-semibold mt-1">
          <span className="text-red-deep">{nt.min_units - units} more {unitWord}s</span> to {nt.label} price (₹{nt.flat_off_per_unit} off each)
        </p>
      )}
    </div>
  );
}
