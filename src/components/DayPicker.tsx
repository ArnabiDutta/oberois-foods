"use client";
import { useEffect, useMemo, useState } from "react";
import { buildDays, MONTHS, WD, istParts, type Day } from "@/lib/time";

// Each weekday gets its own colour so the strip feels playful but stays readable.
const DAY_STYLES = [
  "bg-yellow text-ink",
  "bg-red text-white",
  "bg-ink text-yellow",
  "bg-paper text-ink",
  "bg-yellow text-ink",
  "bg-red text-white",
  "bg-ink text-white",
];

/** Big horizontal strip of day cards (3 weeks) plus 30-minute slot chips. India time throughout. */
export function DayPicker({ value, onChange }: { value: number | null; onChange: (ms: number | null) => void }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  const days = useMemo(() => (now ? buildDays(now, 21) : []), [now]);
  const selectedKey = value ? (() => { const p = istParts(value); return days.find((d) => d.y === p.y && d.m === p.m && d.day === p.day)?.key; })() : null;
  const [dayKey, setDayKey] = useState<string | null>(null);
  const active: Day | undefined = days.find((d) => d.key === (dayKey ?? selectedKey)) ?? undefined;

  // Drop a stored slot that is no longer valid (e.g. the page was left open overnight).
  useEffect(() => {
    if (!now || !value) return;
    const ok = days.some((d) => d.slots.some((s) => s.ms === value && s.ok));
    if (!ok) onChange(null);
  }, [now, days, value, onChange]);

  if (!now) return <div className="h-40 rounded-3xl bg-paper animate-pulse" />;

  return (
    <div>
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 snap-x" role="listbox" aria-label="Delivery date">
        {days.map((d) => {
          const isSel = active?.key === d.key;
          const style = DAY_STYLES[d.wd];
          return (
            <button
              key={d.key}
              role="option"
              aria-selected={isSel}
              aria-disabled={!d.available}
              disabled={!d.available}
              onClick={() => setDayKey(d.key)}
              className={`snap-start shrink-0 w-[92px] h-[124px] rounded-3xl flex flex-col items-center justify-center relative transition active:scale-95 ${
                d.available ? style : "bg-ink/5 text-ink/35"
              } ${isSel ? "ring-4 ring-ink ring-offset-2 -translate-y-1" : ""}`}
            >
              <span className="text-xs font-bold uppercase tracking-wider">{WD[d.wd]}</span>
              <span className="display text-5xl leading-none my-1">{d.day}</span>
              <span className="text-xs font-semibold">{MONTHS[d.m]}</span>
              {!d.available && <span className="absolute bottom-2 text-[10px] font-semibold leading-tight px-1 text-center">{d.closed ? "Closed" : "Too soon"}</span>}
              {d.available && d.peak && <span className="absolute -top-2 bg-white text-red-deep text-[10px] font-bold rounded-full px-2 py-0.5 shadow">🔥 Busy day</span>}
            </button>
          );
        })}
      </div>
      <p className="text-sm text-mute mt-2">We need at least 24 hours to cook for you. Closed on Tuesdays.</p>
      {active && (
        <div className="mt-5">
          <p className="font-semibold mb-3">
            Delivery time on {WD[active.wd]} {active.day} {MONTHS[active.m]}
          </p>
          <div className="flex flex-wrap gap-2" role="listbox" aria-label="Delivery time">
            {active.slots.map((s) => (
              <button
                key={s.ms}
                role="option"
                aria-selected={value === s.ms}
                disabled={!s.ok}
                onClick={() => onChange(s.ms)}
                className={`h-11 px-4 rounded-full font-semibold num transition ${
                  value === s.ms ? "bg-red text-white" : s.ok ? "bg-white shadow-[inset_0_0_0_2px_#141414] hover:bg-yellow-soft" : "bg-ink/5 text-ink/30 line-through"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
