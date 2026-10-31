"use client";
import { useEffect, useRef, useState } from "react";
import type { Diet, Dish } from "@/lib/menu";
import { asset } from "@/lib/site";

export function Wordmark({ className = "", size = "text-3xl" }: { className?: string; size?: string }) {
  return (
    <span className={`display ${size} text-yellow tracking-tight ${className}`} style={{ textShadow: "0.06em 0.06em 0 #141414" }} aria-label="Oberoi's">
      OBEROI&rsquo;S
    </span>
  );
}

export function VegMark({ diet, size = 16 }: { diet: Diet; size?: number }) {
  const c = diet === "veg" ? "var(--color-veg)" : "var(--color-nonveg)";
  return (
    <span
      role="img"
      aria-label={diet === "veg" ? "Vegetarian" : "Non-vegetarian"}
      className="inline-grid place-items-center shrink-0 bg-white rounded-[3px]"
      style={{ width: size, height: size, border: `2px solid ${c}` }}
    >
      {diet === "veg" ? (
        <span className="rounded-full" style={{ width: size * 0.45, height: size * 0.45, background: c }} />
      ) : (
        <span style={{ width: 0, height: 0, borderLeft: `${size * 0.25}px solid transparent`, borderRight: `${size * 0.25}px solid transparent`, borderBottom: `${size * 0.45}px solid ${c}` }} />
      )}
    </span>
  );
}

/** Rolling digits. Each digit is a vertical strip that slides to its value. */
export function Odometer({ value, prefix = "", className = "" }: { value: number; prefix?: string; className?: string }) {
  const s = Math.round(value).toLocaleString("en-IN");
  return (
    <span className={`num inline-flex items-baseline ${className}`} aria-live="polite" aria-atomic="true">
      <span className="sr-only">{prefix + s}</span>
      <span aria-hidden="true" className="inline-flex">
        {prefix}
        {s.split("").map((ch, i) =>
          /\d/.test(ch) ? (
            <span className="odo" key={`${s.length}-${i}`}>
              <span className="odo-col" style={{ transform: `translateY(-${+ch}em)` }}>
                {Array.from({ length: 10 }, (_, d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={`${s.length}-${i}`}>{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}

const TILE_COLORS = [
  ["var(--color-red)", "var(--color-white)"],
  ["var(--color-yellow)", "var(--color-ink)"],
  ["var(--color-ink)", "var(--color-yellow)"],
  ["var(--color-paper)", "var(--color-red)"],
];
const initials = (n: string) =>
  n.replace(/\(.*?\)/g, "").split(/[\s/:+&-]+/).filter((w) => w && /[A-Za-z]/.test(w[0])).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

/** Dish image in a fixed-ratio frame. Without a photo, a bold typographic tile (never stock). */
export function DishImage({ dish, className = "", rounded = "rounded-2xl" }: { dish: Dish; className?: string; rounded?: string }) {
  const h = [...dish.name].reduce((a, c) => a + c.charCodeAt(0), 0) % TILE_COLORS.length;
  const [bg, fg] = TILE_COLORS[h];
  if (dish.image)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={asset(dish.image)} alt={dish.displayName} loading="lazy" decoding="async" className={`object-cover w-full h-full ${rounded} ${className}`} />
    );
  return (
    <div className={`w-full h-full grid place-items-center ${rounded} ${className}`} style={{ background: bg }} aria-hidden="true">
      <span className="display text-[2.4em]" style={{ color: fg }}>
        {initials(dish.displayName)}
      </span>
    </div>
  );
}

export function Stepper({
  value, onChange, min = 0, max = 9999, label, big = false, disabledMinusReason,
}: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string; big?: boolean; disabledMinusReason?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const v = useRef(value);
  v.current = value;
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const startHold = (dir: 1 | -1) => {
    let step = 1, count = 0;
    const tick = () => {
      onChange(clamp(v.current + dir * step));
      count++;
      if (count > 6) step = 5;
      if (count > 16) step = 10;
      hold.current = setTimeout(tick, count === 1 ? 400 : 90);
    };
    tick();
  };
  const stop = () => {
    if (hold.current) clearTimeout(hold.current);
  };
  useEffect(() => stop, []);
  const btn = big ? "w-16 h-16 md:w-20 md:h-20 text-4xl" : "w-11 h-11 text-2xl";
  return (
    <div className={`inline-flex items-center ${big ? "gap-3 md:gap-5" : "gap-1.5"}`} role="group" aria-label={label}>
      <button
        type="button"
        className={`${btn} rounded-full grid place-items-center bg-ink text-yellow font-bold select-none active:scale-95 transition disabled:opacity-30`}
        aria-label={`Fewer ${label}`}
        disabled={value <= min}
        title={value <= min ? disabledMinusReason : undefined}
        onPointerDown={(e) => { e.preventDefault(); startHold(-1); }}
        onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChange(clamp(value - 1)); } }}
      >
        −
      </button>
      <input
        inputMode="numeric"
        aria-label={label}
        className={`num text-center bg-transparent font-display font-extrabold outline-none ${big ? "text-6xl md:text-8xl w-[3.2ch]" : "text-2xl w-[3ch]"}`}
        style={{ fontFamily: "var(--font-display)" }}
        value={draft ?? String(value)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
        onBlur={() => { if (draft !== null) onChange(clamp(parseInt(draft || "0", 10))); setDraft(null); }}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          if (e.key === "ArrowUp") { e.preventDefault(); onChange(clamp(value + 1)); }
          if (e.key === "ArrowDown") { e.preventDefault(); onChange(clamp(value - 1)); }
        }}
      />
      <button
        type="button"
        className={`${btn} rounded-full grid place-items-center bg-red text-white font-bold select-none active:scale-95 transition disabled:opacity-30`}
        aria-label={`More ${label}`}
        disabled={value >= max}
        onPointerDown={(e) => { e.preventDefault(); startHold(1); }}
        onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChange(clamp(value + 1)); } }}
      >
        +
      </button>
    </div>
  );
}

export function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const f = () => setR(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

/** One-shot confetti of small red/yellow squares from an element. */
export function burstConfetti(el: HTMLElement | null) {
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 22; i++) {
    const s = document.createElement("span");
    const size = 6 + Math.random() * 6;
    Object.assign(s.style, {
      position: "fixed", left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, width: `${size}px`, height: `${size}px`,
      background: i % 2 ? "#F8C82A" : "#E83036", borderRadius: "2px", zIndex: "90", pointerEvents: "none",
      animation: `confetti ${600 + Math.random() * 500}ms cubic-bezier(.2,.8,.2,1) forwards`,
    } as CSSStyleDeclaration);
    s.style.setProperty("--dx", `${(Math.random() - 0.5) * 260}px`);
    s.style.setProperty("--dy", `${-60 - Math.random() * 160}px`);
    s.style.setProperty("--r", `${Math.random() * 540}deg`);
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1300);
  }
}
