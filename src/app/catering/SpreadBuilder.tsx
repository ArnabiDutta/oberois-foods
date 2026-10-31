"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import config from "@data/pricing.config.json";
import { DISH_BY_ID, GROUP_META, GROUP_ORDER, dishesInGroup, portionOf, type BuilderGroup, type Dish, type PortionKey } from "@/lib/menu";
import { dishPrice, inr, online, priceSpread, nextTier } from "@/lib/pricing";
import { defaultPortion, qtyLabel, suggest, unitWord, type Line } from "@/lib/serving";
import { uid, useHydrated, useStore } from "@/lib/store";
import { DishImage, Odometer, Stepper, VegMark, burstConfetti } from "@/components/ui";
import { DayPicker } from "@/components/DayPicker";
import { Trash } from "@phosphor-icons/react/dist/ssr";

const MIN_GUESTS = config.ordering_modes.custom_spread.min_guests;
export const OCCASIONS = ["Birthday", "House party", "Pooja", "Office lunch", "Kitty party", "Festival", "Anniversary", "Other"];

export function SpreadBuilder() {
  const h = useHydrated();
  const router = useRouter();
  const s = useStore();
  const sp = h ? s.spread : { occasion: "", vegGuests: 20, nonvegGuests: 20, lines: [] as Line[], slotMs: null };
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [picker, setPicker] = useState<BuilderGroup | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const guests = sp.vegGuests + sp.nonvegGuests;

  // Re-size every untouched dish whenever the guest counts change.
  const resize = (lines: Line[], v = sp.vegGuests, nv = sp.nonvegGuests) => suggest(lines, DISH_BY_ID, v, nv);
  const setGuests = (v: number, nv: number) => s.setSpread({ vegGuests: v, nonvegGuests: nv, lines: resize(sp.lines, v, nv) });

  const totals = useMemo(() => {
    let store = 0, onl = 0, missing = false;
    for (const l of sp.lines) {
      const b = portionOf(DISH_BY_ID[l.dishId], l.portion).base;
      if (b == null) { missing = true; continue; }
      store += b * l.qty;
      onl += (online(b) ?? 0) * l.qty;
    }
    return { ...priceSpread(store, onl, guests), missing };
  }, [sp.lines, guests]);

  const barRef = useRef<HTMLDivElement>(null);
  const prevTier = useRef(totals.tier.min_units);
  useEffect(() => {
    if (totals.tier.min_units > prevTier.current && totals.discount > 0) burstConfetti(barRef.current);
    prevTier.current = totals.tier.min_units;
  }, [totals.tier.min_units, totals.discount]);

  const toggleDish = (d: Dish) => {
    const has = sp.lines.some((l) => l.dishId === d.id);
    const lines = has ? sp.lines.filter((l) => l.dishId !== d.id) : [...sp.lines, { dishId: d.id, portion: defaultPortion(d), qty: 1, edited: false }];
    s.setSpread({ lines: resize(lines) });
  };
  const setLine = (id: string, p: Partial<Line>) =>
    s.setSpread({ lines: resize(sp.lines.map((l) => (l.dishId === id ? { ...l, ...p } : l))) });

  const vegOnlyEvent = sp.nonvegGuests === 0;
  const nonvegLinesWithNoNonveg = vegOnlyEvent && sp.lines.some((l) => DISH_BY_ID[l.dishId].diet === "nonveg");
  const has = (g: BuilderGroup) => sp.lines.some((l) => DISH_BY_ID[l.dishId].group === g);
  const balanceHint = has("mains") && !has("breads") && !has("rice") ? "You have curries but no breads or rice. Add some rotis?" : null;
  const nt = nextTier(guests, "spread");

  const addToCart = () => {
    s.addToCart({ kind: "spread", uid: s.editing ?? uid(), name: sp.occasion ? `${sp.occasion} spread` : "Party spread", occasion: sp.occasion, vegGuests: sp.vegGuests, nonvegGuests: sp.nonvegGuests, lines: sp.lines });
    if (sp.slotMs) s.setCheckout({ slotMs: sp.slotMs });
    s.set({ editing: null });
    router.push("/cart/");
  };

  const stepOk = { 1: guests >= MIN_GUESTS, 2: sp.lines.length > 0 && !totals.missing };

  return (
    <div className="bg-white">
      {/* Title + progress */}
      <div className="bg-yellow">
        <div className="mx-auto max-w-[1100px] px-4 md:px-8 pt-10 pb-8">
          <p className="font-bold">Build your spread</p>
          <h1 className="display text-6xl md:text-8xl mt-1">
            {step === 1 ? "Who's eating?" : step === 2 ? "Pick the food." : "Looks delicious."}
          </h1>
          <ol className="mt-8 grid grid-cols-3 gap-2" aria-label="Steps">
            {(["Guests & date", "Dishes", "Review"] as const).map((label, i) => {
              const n = (i + 1) as 1 | 2 | 3;
              const done = step > n;
              return (
                <li key={label}>
                  <button
                    onClick={() => (n < step || (n === 2 && stepOk[1]) || (n === 3 && stepOk[1] && stepOk[2])) && setStep(n)}
                    aria-current={step === n ? "step" : undefined}
                    className="w-full text-left"
                  >
                    <span className={`block h-3 rounded-full transition-colors duration-300 ${step >= n ? "bg-ink" : "bg-ink/15"}`} />
                    <span className={`block mt-2 text-sm font-bold ${step === n ? "" : "text-ink/80"}`}>
                      {done ? "✓ " : `${n}. `}
                      {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="mx-auto max-w-[1100px] px-4 md:px-8 py-12 md:py-16">
        {step === 1 && (
          <div className="space-y-16">
            <section aria-labelledby="g-h">
              <h2 id="g-h" className="display text-4xl">Guests</h2>
              <p className="text-mute mt-1">Count veg and non-veg guests separately. We size each dish for the people who'll eat it.</p>
              <div className="mt-6 grid md:grid-cols-2 gap-4">
                <div className="rounded-[32px] bg-paper p-6 md:p-8">
                  <p className="flex items-center gap-2 font-bold text-lg"><VegMark diet="veg" /> Veg guests</p>
                  <div className="mt-4"><Stepper big value={sp.vegGuests} max={1500} label="veg guests" onChange={(n) => setGuests(n, sp.nonvegGuests)} /></div>
                </div>
                <div className="rounded-[32px] bg-paper p-6 md:p-8">
                  <p className="flex items-center gap-2 font-bold text-lg"><VegMark diet="nonveg" /> Non-veg guests</p>
                  <div className="mt-4"><Stepper big value={sp.nonvegGuests} max={1500} label="non-veg guests" onChange={(n) => setGuests(sp.vegGuests, n)} /></div>
                </div>
              </div>
              <p className={`mt-4 font-semibold ${guests < MIN_GUESTS ? "text-red" : ""}`}>
                {guests} guests in total{guests < MIN_GUESTS ? ` · spreads start at ${MIN_GUESTS} guests (for fewer, try a thali)` : ""}
              </p>
            </section>

            <section aria-labelledby="o-h">
              <h2 id="o-h" className="display text-4xl">What's the occasion?</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {OCCASIONS.map((o) => (
                  <button key={o} className="chip" aria-pressed={sp.occasion === o} onClick={() => s.setSpread({ occasion: sp.occasion === o ? "" : o })}>
                    {o}
                  </button>
                ))}
              </div>
            </section>

            <section aria-labelledby="d-h">
              <h2 id="d-h" className="display text-4xl">When?</h2>
              <p className="text-mute mt-1 mb-5">Pick a day, then a delivery time. You can change it at checkout.</p>
              <DayPicker value={sp.slotMs} onChange={(ms) => s.setSpread({ slotMs: ms })} />
            </section>

            <div className="flex justify-end">
              <button className="btn btn-red text-lg px-8" disabled={!stepOk[1]} onClick={() => { setStep(2); window.scrollTo({ top: 0 }); }}>
                Next: pick the food →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 bg-ink text-yellow rounded-full pl-2 pr-4 h-11 font-bold">
                <span className="bg-yellow text-ink rounded-full px-2 py-0.5 text-xs">AUTO</span>
                Sized for {guests} guests ({sp.vegGuests} veg · {sp.nonvegGuests} non-veg)
              </span>
              <button className="chip" onClick={() => setStep(1)}>Edit guests</button>
              {sp.lines.some((l) => l.edited) && (
                <button className="chip" onClick={() => s.setSpread({ lines: resize(sp.lines.map((l) => ({ ...l, edited: false }))) })}>
                  Reset to suggested
                </button>
              )}
            </div>
            {nonvegLinesWithNoNonveg && <p className="mt-4 bg-yellow-soft rounded-2xl p-4 font-semibold">You have 0 non-veg guests, so non-veg dishes are sized at 1 portion. Remove them or add non-veg guests.</p>}

            <div className="mt-10 space-y-5">
              {GROUP_ORDER.map((g) => {
                const lines = sp.lines.filter((l) => DISH_BY_ID[l.dishId].group === g);
                const isOpen = open[g] ?? true;
                return (
                  <section key={g} className="rounded-[28px] shadow-[inset_0_0_0_2px_rgba(20,20,20,.1)]">
                    <button className="w-full flex items-center justify-between p-5 md:p-6" aria-expanded={isOpen} onClick={() => setOpen({ ...open, [g]: !isOpen })}>
                      <span className="display text-3xl md:text-4xl">
                        {GROUP_META[g].label} <span className="text-mute text-lg font-sans font-semibold tracking-normal">({lines.length})</span>
                      </span>
                      <span className={`text-2xl transition ${isOpen ? "rotate-180" : ""}`} aria-hidden="true">⌄</span>
                    </button>
                    {isOpen && (
                      <div className="px-3 md:px-6 pb-6">
                        <ul className="divide-y-2 divide-ink/5">
                          {lines.map((l) => (
                            <SpreadRow key={l.dishId} line={l} vegGuests={sp.vegGuests} nonvegGuests={sp.nonvegGuests} onChange={(p) => setLine(l.dishId, p)} onRemove={() => toggleDish(DISH_BY_ID[l.dishId])} />
                          ))}
                        </ul>
                        <button className="mt-3 w-full h-14 rounded-2xl border-[2.5px] border-dashed border-ink/30 font-bold hover:border-ink hover:bg-paper transition" onClick={() => setPicker(g)}>
                          + Add {GROUP_META[g].label.toLowerCase()}
                        </button>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
            {balanceHint && <p className="mt-6 bg-paper rounded-2xl p-4 font-semibold">💡 {balanceHint}</p>}
            <div className="mt-10 flex justify-between gap-3">
              <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-red text-lg px-8" disabled={!stepOk[2]} onClick={() => { setStep(3); window.scrollTo({ top: 0 }); }}>
                Review →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-10">
            <div className="rounded-[32px] bg-paper p-6 md:p-10">
              <p className="font-bold text-red-deep">{sp.occasion || "Party"} · {guests} guests</p>
              <h2 className="display text-5xl mt-1">Your menu</h2>
              {GROUP_ORDER.map((g) => {
                const lines = sp.lines.filter((l) => DISH_BY_ID[l.dishId].group === g);
                if (!lines.length) return null;
                return (
                  <div key={g} className="mt-8">
                    <h3 className="display text-2xl border-b-2 border-ink pb-2">{GROUP_META[g].label}</h3>
                    <ul className="mt-3 space-y-2">
                      {lines.map((l) => {
                        const d = DISH_BY_ID[l.dishId];
                        const p = dishPrice(d, l.portion);
                        return (
                          <li key={l.dishId} className="flex items-baseline gap-3">
                            <VegMark diet={d.diet} size={13} />
                            <span className="font-semibold">{d.displayName}</span>
                            <span className="text-mute text-sm">{qtyLabel(d, l.portion, l.qty)}</span>
                            <span className="ml-auto num font-semibold">{p == null ? "price soon" : inr(p * l.qty)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
            <div>
              <div className="rounded-[32px] bg-ink text-white on-dark p-6 md:p-8 lg:sticky lg:top-24">
                <p className="text-white/80">Total for {guests} guests</p>
                {totals.discount > 0 && <p className="display text-3xl text-white/50 mt-2"><span className="strike">{inr(totals.subtotal)}</span></p>}
                <p className="display text-6xl text-yellow mt-1"><Odometer value={totals.total} prefix="₹" /></p>
                <p className="mt-2 text-white num">≈ {inr(totals.perGuest)} per guest · GST as applicable</p>
                {totals.discount > 0 && (
                  <p className="mt-4 bg-yellow text-ink rounded-2xl px-4 py-3 font-bold">
                    {totals.tier.label} price: −{inr(totals.discount)}
                    {totals.capped ? " (maximum for this menu)" : ` (₹${totals.tier.flat_off_per_unit} off per guest)`}
                  </p>
                )}
                {nt && <p className="mt-3 text-sm text-white">{nt.min_units - guests} more guests unlocks ₹{nt.flat_off_per_unit} off per guest.</p>}
                <button className="btn btn-yellow w-full mt-6 text-lg" onClick={addToCart} disabled={!stepOk[1] || !stepOk[2]}>
                  {s.editing ? "Update cart" : "Add to cart"} →
                </button>
                <p className="mt-3 text-sm text-white/80">Nothing is charged now. We confirm everything with you on WhatsApp first.</p>
              </div>
              <button className="btn btn-ghost mt-4" onClick={() => setStep(2)}>← Change dishes</button>
            </div>
          </div>
        )}
      </div>

      {/* Sticky bar */}
      {step !== 3 && (
        <div ref={barRef} className="sticky bottom-0 z-40 bg-ink text-white on-dark">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8 py-3 flex items-center gap-4">
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-white/80">{guests} guests · {sp.lines.length} dishes{totals.discount > 0 ? ` · ${totals.tier.label} price` : ""}</p>
              <p className="display text-2xl md:text-3xl text-yellow flex items-baseline gap-2">
                <Odometer value={totals.total} prefix="₹" />
                {guests > 0 && sp.lines.length > 0 && <span className="text-sm text-white/80 font-sans font-semibold tracking-normal">≈ {inr(totals.perGuest)}/guest</span>}
              </p>
            </div>
            {step === 1 ? (
              <button className="btn btn-red ml-auto" disabled={!stepOk[1]} onClick={() => setStep(2)}>Next →</button>
            ) : (
              <button className="btn btn-red ml-auto" disabled={!stepOk[2]} onClick={() => setStep(3)}>Review →</button>
            )}
          </div>
        </div>
      )}

      {picker && <DishPicker group={picker} selected={new Set(sp.lines.map((l) => l.dishId))} onToggle={toggleDish} onClose={() => setPicker(null)} defaultVegOnly={vegOnlyEvent} />}
      <p className="sr-only" aria-live="polite">Total {inr(totals.total)}</p>
      <div className="mx-auto max-w-[1100px] px-4 md:px-8 pb-10 text-sm text-mute">
        Want one plate per person instead? <Link href="/build/" className="underline font-semibold text-ink">Design a thali</Link>.
      </div>
    </div>
  );
}

function SpreadRow({ line, onChange, onRemove, vegGuests, nonvegGuests }: { line: Line; onChange: (p: Partial<Line>) => void; onRemove: () => void; vegGuests: number; nonvegGuests: number }) {
  const d = DISH_BY_ID[line.dishId];
  const price = dishPrice(d, line.portion);
  const who = d.diet === "veg" ? `${vegGuests + nonvegGuests} guests` : `${nonvegGuests} non-veg guests`;
  return (
    <li className="py-4 flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0"><DishImage dish={d} className="text-[12px]" /></div>
      <div className="min-w-0 flex-1 basis-40">
        <p className="flex items-center gap-2 font-bold leading-snug"><VegMark diet={d.diet} size={13} /> {d.displayName}</p>
        <p className="text-sm text-mute num">
          {price == null ? <span className="text-red-deep font-semibold">Price coming soon</span> : `${inr(price)} per ${d.group === "breads" || d.group === "desserts" ? "piece" : line.portion === "single" ? "plate" : portionOf(d, line.portion).label.toLowerCase()}`}
          {" · "}{line.edited ? <span className="text-ink font-semibold">● edited</span> : `suggested for ${who}`}
        </p>
      </div>
      {d.portions.length > 1 && (
        <div className="flex rounded-full bg-paper p-1" role="radiogroup" aria-label={`${d.displayName} portion`}>
          {d.portions.map((p) => (
            <button key={p.key} role="radio" aria-checked={line.portion === p.key} onClick={() => onChange({ portion: p.key as PortionKey })} className={`h-9 px-3 rounded-full text-sm font-bold transition ${line.portion === p.key ? "bg-ink text-yellow" : ""}`}>
              {p.label}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <Stepper value={line.qty} min={1} max={999} label={`${d.displayName} ${unitWord(d, line.portion)}`} onChange={(n) => onChange({ qty: n, edited: true })} />
        <span className="text-sm text-mute w-12">{unitWord(d, line.portion)}</span>
      </div>
      <span className="num font-bold w-24 text-right">{price == null ? "-" : inr(price * line.qty)}</span>
      <button onClick={onRemove} className="w-10 h-10 rounded-full grid place-items-center hover:bg-red hover:text-white transition" aria-label={`Remove ${d.displayName}`}>
        <Trash size={20} weight="bold" aria-hidden="true" />
      </button>
    </li>
  );
}

function DishPicker({ group, selected, onToggle, onClose, defaultVegOnly }: { group: BuilderGroup; selected: Set<string>; onToggle: (d: Dish) => void; onClose: () => void; defaultVegOnly: boolean }) {
  const [q, setQ] = useState("");
  const [veg, setVeg] = useState(true);
  const [nonveg, setNonveg] = useState(!defaultVegOnly);
  const [cat, setCat] = useState<string | null>(null);
  const all = dishesInGroup(group);
  const cats = [...new Set(all.map((d) => d.categoryName.replace(/\s*\(new\)/i, "")))];
  const list = all.filter((d) => (d.diet === "veg" ? veg : nonveg) && (!q || d.displayName.toLowerCase().includes(q.toLowerCase())) && (!cat || d.categoryName.replace(/\s*\(new\)/i, "") === cat));
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input")?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; prev?.focus(); };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={`Add ${GROUP_META[group].label}`}>
      <button className="absolute inset-0 bg-ink/50" aria-label="Close" onClick={onClose} />
      <div ref={ref} className="absolute inset-x-0 bottom-0 max-h-[88dvh] md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[520px] bg-white rounded-t-[32px] md:rounded-none md:rounded-l-[32px] flex flex-col sheet-in">
        <div className="p-5 md:p-7 border-b-2 border-ink/5">
          <div className="flex items-center justify-between">
            <h2 className="display text-4xl">{GROUP_META[group].label}</h2>
            <span className="font-bold text-mute">{all.filter((d) => selected.has(d.id)).length} added</span>
          </div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes" className="mt-4 w-full h-12 rounded-2xl px-4 bg-paper outline-none focus:ring-2 focus:ring-ink" aria-label="Search dishes" />
          <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
            <button className="chip shrink-0" aria-pressed={veg} onClick={() => setVeg(!veg)}><VegMark diet="veg" size={13} /> Veg</button>
            <button className="chip shrink-0" aria-pressed={nonveg} onClick={() => setNonveg(!nonveg)}><VegMark diet="nonveg" size={13} /> Non-veg</button>
            {cats.length > 1 && cats.map((c) => (
              <button key={c} className="chip shrink-0" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}>{c}</button>
            ))}
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto p-4 md:p-6 grid grid-cols-2 gap-3 content-start">
          {list.map((d) => {
            const sel = selected.has(d.id);
            const from = Math.min(...d.portions.map((p) => online(p.base) ?? Infinity));
            return (
              <li key={d.id}>
                <button onClick={() => onToggle(d)} aria-pressed={sel} className={`w-full text-left rounded-3xl overflow-hidden transition ${sel ? "selected-ring" : "shadow-[inset_0_0_0_1.5px_rgba(20,20,20,.12)]"}`}>
                  <div className="relative aspect-[4/3]">
                    <DishImage dish={d} rounded="rounded-none" className="text-[18px]" />
                    <span className={`absolute right-2 bottom-2 w-10 h-10 rounded-full grid place-items-center text-2xl font-bold shadow ${sel ? "bg-ink text-yellow" : "bg-red text-white"}`} aria-hidden="true">
                      {sel ? "✓" : "+"}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="flex items-start gap-1.5 font-bold text-sm leading-snug"><span className="mt-0.5"><VegMark diet={d.diet} size={12} /></span>{d.displayName}</p>
                    <p className="text-xs text-mute mt-1 num">{isFinite(from) ? `from ${inr(from)}` : "Price coming soon"}</p>
                  </div>
                </button>
              </li>
            );
          })}
          {!list.length && <li className="col-span-2 text-center text-mute py-10">Nothing matches. Try another filter.</li>}
        </ul>
        <div className="p-4 md:p-6 border-t-2 border-ink/5">
          <button className="btn btn-red w-full text-lg" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
