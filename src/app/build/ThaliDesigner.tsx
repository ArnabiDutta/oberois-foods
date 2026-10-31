"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import config from "@data/pricing.config.json";
import { DISH_BY_ID, GROUP_META, PRESETS, dishesInGroup, type BuilderGroup, type Dish } from "@/lib/menu";
import { inr, priceUnits, thaliItemOnline } from "@/lib/pricing";
import { MAX_BREAD, MAX_MAINS, MAX_SWEET, PRESET_COMPOSITION, emptyThali, kcalOf, priceThali, thaliEntries, type Thali } from "@/lib/thali";
import { uid, useHydrated, useStore } from "@/lib/store";
import { BulkPrice } from "@/components/BulkPrice";
import { DishImage, Odometer, Stepper, VegMark, useReducedMotion } from "@/components/ui";

const GROUPS: BuilderGroup[] = ["starters", "mains", "breads", "rice", "desserts"];
const RULE: Record<string, string> = {
  starters: "Optional · 1 per plate",
  mains: `Pick 1 to ${MAX_MAINS} katoris`,
  breads: `1 kind · up to ${MAX_BREAD} pieces`,
  rice: "Optional · 1 per plate",
  desserts: `Optional · up to ${MAX_SWEET} pieces`,
};
// Rolls and platters don't sit on a plate; they stay in the spread builder.
const inThali = (d: Dish) => !["rumali-rolls", "platters"].includes(d.categoryId);
const MIN_PRESET = config.ordering_modes.special_thali_preset.min_plates;
const MIN_CUSTOM = config.ordering_modes.custom_thali.min_plates;

type SlotKey = "starter" | "main0" | "main1" | "main2" | "bread" | "rice" | "dessert";
const SLOT_POS: Record<SlotKey, { x: number; y: number; r: number; label: string }> = {
  starter: { x: 27, y: 30, r: 17, label: "Starter" },
  main0: { x: 52, y: 20, r: 14, label: "Katori" },
  main1: { x: 74, y: 32, r: 14, label: "Katori" },
  main2: { x: 78, y: 58, r: 14, label: "Katori" },
  bread: { x: 26, y: 64, r: 18, label: "Bread" },
  rice: { x: 52, y: 52, r: 15, label: "Rice" },
  dessert: { x: 58, y: 80, r: 11, label: "Sweet" },
};

function slotDishes(t: Thali): Partial<Record<SlotKey, { id: string; qty: number }>> {
  return {
    starter: t.starter ? { id: t.starter, qty: 1 } : undefined,
    main0: t.mains[0] ? { id: t.mains[0], qty: 1 } : undefined,
    main1: t.mains[1] ? { id: t.mains[1], qty: 1 } : undefined,
    main2: t.mains[2] ? { id: t.mains[2], qty: 1 } : undefined,
    bread: t.bread ?? undefined,
    rice: t.rice ? { id: t.rice, qty: 1 } : undefined,
    dessert: t.dessert ?? undefined,
  };
}

export function ThaliDesigner() {
  const h = useHydrated();
  const router = useRouter();
  const s = useStore();
  const thali = h ? s.thali : emptyThali();
  const presetId = h ? s.presetId : null;
  const plates = h ? s.plates : 10;
  const vegOnly = h ? s.vegOnly : false;
  const [toast, setToast] = useState<{ text: string; actions?: { label: string; run: () => void }[] } | null>(null);
  const [shake, setShake] = useState(false);
  const plateRef = useRef<HTMLDivElement>(null);
  const miniRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const price = priceThali(thali, presetId);
  const isPreset = price.isPreset;
  const wasPreset = !!presetId && !isPreset;
  const min = isPreset ? MIN_PRESET : MIN_CUSTOM;
  const bulk = priceUnits(price.base, price.unitOnline, plates);
  const entries = thaliEntries(thali);
  const hasNonVeg = entries.some((e) => e.dish.diet === "nonveg");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const update = (t: Thali) => s.setThali(t);

  /** Fly a copy of the tapped card's image into its slot. */
  const fly = (from: HTMLElement | null, slot: SlotKey) => {
    if (reduced || !from) return;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    const root = desktop ? plateRef.current : miniRef.current;
    const target = root?.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
    if (!target) return;
    const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    const ghost = from.cloneNode(true) as HTMLElement;
    Object.assign(ghost.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: "80", pointerEvents: "none", borderRadius: "999px", overflow: "hidden", boxShadow: "0 18px 40px rgba(0,0,0,.35)" });
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const sc = Math.max(0.25, Math.min(b.width / a.width, 1.2));
    const lift = Math.min(-80, dy * 0.3 - 80);
    ghost.animate(
      [
        { transform: "translate(0,0) scale(1.05)", offset: 0 },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 + lift}px) scale(${(1 + sc) / 2}) rotate(-8deg)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(${sc * 1.06}, ${sc * 0.94})`, offset: 0.9 },
        { transform: `translate(${dx}px, ${dy}px) scale(${sc})`, offset: 1 },
      ],
      { duration: 440, easing: "cubic-bezier(.77,0,.175,1)" },
    ).onfinish = () => ghost.remove();
  };

  const nudge = (text: string, actions?: { label: string; run: () => void }[]) => {
    setShake(true);
    setTimeout(() => setShake(false), 320);
    setToast({ text, actions });
  };

  const toggle = (d: Dish, imgEl: HTMLElement | null) => {
    const t: Thali = structuredClone(thali);
    switch (d.group) {
      case "starters":
        if (t.starter === d.id) t.starter = null;
        else { t.starter = d.id; fly(imgEl, "starter"); }
        break;
      case "mains": {
        const i = t.mains.indexOf(d.id);
        if (i >= 0) t.mains.splice(i, 1);
        else if (t.mains.length >= MAX_MAINS) {
          return nudge(`Your thali holds ${MAX_MAINS} katoris. Swap one?`, t.mains.map((m, k) => ({
            label: `Swap ${DISH_BY_ID[m].displayName}`,
            run: () => { const n = structuredClone(thali); n.mains[k] = d.id; update(n); },
          })));
        } else { t.mains.push(d.id); fly(imgEl, `main${t.mains.length - 1}` as SlotKey); }
        break;
      }
      case "breads":
        if (t.bread?.id === d.id) t.bread = null;
        else { t.bread = { id: d.id, qty: t.bread?.qty ?? 2 }; fly(imgEl, "bread"); }
        break;
      case "rice":
        if (t.rice === d.id) t.rice = null;
        else { t.rice = d.id; fly(imgEl, "rice"); }
        break;
      case "desserts":
        if (t.dessert?.id === d.id) t.dessert = null;
        else { t.dessert = { id: d.id, qty: 1 }; fly(imgEl, "dessert"); }
        break;
    }
    update(t);
  };

  const removeSlot = (k: SlotKey) => {
    const t: Thali = structuredClone(thali);
    if (k === "starter") t.starter = null;
    else if (k.startsWith("main")) t.mains.splice(+k.slice(4), 1);
    else if (k === "bread") t.bread = null;
    else if (k === "rice") t.rice = null;
    else t.dessert = null;
    update(t);
  };

  const isSelected = (d: Dish) =>
    thali.starter === d.id || thali.mains.includes(d.id) || thali.bread?.id === d.id || thali.rice === d.id || thali.dessert?.id === d.id;

  const setVegOnly = (v: boolean) => {
    s.set({ vegOnly: v });
    if (v && hasNonVeg) {
      setToast({
        text: "Your plate has non-veg items.",
        actions: [{
          label: "Remove them",
          run: () => {
            const t: Thali = structuredClone(thali);
            const veg = (id: string | null | undefined) => !!id && DISH_BY_ID[id].diet === "veg";
            t.starter = veg(t.starter) ? t.starter : null;
            t.mains = t.mains.filter(veg);
            if (t.bread && !veg(t.bread.id)) t.bread = null;
            if (!veg(t.rice)) t.rice = null;
            update(t);
          },
        }],
      });
    }
  };

  const loadPreset = (id: string) => {
    s.set({ presetId: id, thali: structuredClone(PRESET_COMPOSITION[id]), plates: Math.max(plates, MIN_PRESET), thaliName: DISH_BY_ID[id].displayName });
  };

  const addToCart = () => {
    let name = s.thaliName.trim() || (isPreset ? DISH_BY_ID[presetId!].displayName : "Custom thali");
    // An edited classic is no longer the classic: say so, so the kitchen isn't confused.
    if (!isPreset && PRESETS.some((p) => p.displayName === name)) name = `${name} (customised)`;
    s.addToCart({ kind: "thali", uid: s.editing ?? uid(), name, presetId: isPreset ? presetId : null, thali: structuredClone(thali), plates });
    s.set({ editing: null });
    router.push("/cart/");
  };

  const canAdd = thali.mains.length > 0 && plates >= min && !price.missingPrice;
  const slots = slotDishes(thali);

  return (
    <div className="bg-white">
      <div className="lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* LEFT: the plate (desktop) */}
        <section aria-label="Your plate" className="hidden lg:block bg-red text-white on-dark">
          <div className="sticky top-[68px] h-[calc(100dvh-68px)] flex flex-col px-10 xl:px-16 py-10">
            <p className="font-semibold text-white">Design your thali</p>
            <h1 className="display text-6xl xl:text-7xl mt-2">
              One perfect plate.
              <br />
              <span className="text-yellow">Times everyone.</span>
            </h1>
            <div className="flex-1 grid place-items-center min-h-0 py-6">
              <div ref={plateRef} className={`relative aspect-square h-full max-h-[460px] ${shake ? "shake" : ""}`}>
                <Plate slots={slots} onRemove={removeSlot} />
              </div>
            </div>
            <PlateStats perPlate={price.unitOnline} kcal={price.kcal} isPreset={isPreset} wasPreset={wasPreset} min={min} />
          </div>
        </section>

        {/* RIGHT: choices */}
        <section aria-label="Choose dishes" className="min-w-0">
          {/* Mobile header + compact plate */}
          <div className="lg:hidden bg-red text-white on-dark px-4 pt-6 pb-4">
            <h1 className="display text-5xl">Design your thali</h1>
            <p className="mt-2 text-white">Build one plate, then multiply it for everyone.</p>
          </div>
          <div ref={miniRef} className={`lg:hidden sticky top-[68px] z-30 bg-red text-white on-dark px-4 pb-3 pt-2 shadow-[0_8px_16px_rgba(0,0,0,.15)] ${shake ? "shake" : ""}`}>
            <MiniPlate slots={slots} onRemove={removeSlot} />
            <div className="flex items-center justify-between mt-2 text-sm font-semibold">
              <span>
                <Odometer value={price.unitOnline} prefix="₹" className="display text-2xl" /> <span className="text-white">/ plate</span>
              </span>
              <span className="text-white">~{price.kcal} kcal est.</span>
            </div>
          </div>

          <div className="px-4 md:px-10 xl:px-14 py-10 space-y-16">
            {/* Presets + filters */}
            <div>
              <h2 className="display text-3xl md:text-4xl">Start from a classic</h2>
              <p className="text-mute mt-1">Or build from scratch below. Classics need at least {MIN_PRESET} plates.</p>
              <div className="mt-5 grid sm:grid-cols-2 gap-3">
                {PRESETS.map((p) => {
                  const active = presetId === p.id && isPreset;
                  const pp = priceThali(PRESET_COMPOSITION[p.id], p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => loadPreset(p.id)}
                      aria-pressed={active}
                      className={`text-left rounded-3xl p-5 transition active:scale-[.98] ${active ? "bg-ink text-white" : "bg-paper hover:bg-yellow-soft"}`}
                    >
                      <span className="flex items-center gap-2">
                        <VegMark diet={p.diet} />
                        <span className="display text-2xl">{p.displayName}</span>
                      </span>
                      <span className={`block text-sm mt-2 ${active ? "text-white" : "text-mute"}`}>{p.contents?.join(" · ")}</span>
                      <span className="block mt-3 font-bold num">
                        {inr(pp.unitOnline)} / plate <span className={`font-normal ${active ? "text-yellow" : "text-mute"}`}>· min {MIN_PRESET}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button className="chip" aria-pressed={vegOnly} onClick={() => setVegOnly(!vegOnly)}>
                  <VegMark diet="veg" size={14} /> Veg only
                </button>
                {entries.length > 0 && (
                  <button className="chip" onClick={() => s.set({ thali: emptyThali(), presetId: null })}>
                    Clear plate
                  </button>
                )}
              </div>
            </div>

            {GROUPS.map((g) => {
              const list = dishesInGroup(g).filter(inThali).filter((d) => !vegOnly || d.diet === "veg");
              if (!list.length) return null;
              return (
                <div key={g} id={`g-${g}`}>
                  <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-3">
                    <h2 className="display text-4xl md:text-5xl">{GROUP_META[g].label}</h2>
                    <span className="text-sm font-semibold text-mute text-right">{RULE[g]}</span>
                  </div>
                  <ul className="mt-5 grid sm:grid-cols-2 gap-3">
                    {list.map((d) => (
                      <DishCard
                        key={d.id}
                        dish={d}
                        selected={isSelected(d)}
                        onToggle={toggle}
                        qty={g === "breads" && thali.bread?.id === d.id ? thali.bread.qty : g === "desserts" && thali.dessert?.id === d.id ? thali.dessert.qty : null}
                        maxQty={g === "breads" ? MAX_BREAD : MAX_SWEET}
                        onQty={(n) => {
                          const t: Thali = structuredClone(thali);
                          if (g === "breads" && t.bread) t.bread.qty = n;
                          if (g === "desserts" && t.dessert) t.dessert.qty = n;
                          update(t);
                        }}
                      />
                    ))}
                  </ul>
                </div>
              );
            })}

            {/* Multiply */}
            <div className="rounded-[32px] bg-paper p-6 md:p-10" id="plates">
              <h2 className="display text-4xl md:text-5xl">How many plates?</h2>
              <p className="text-mute mt-1">Every plate is the same. Minimum {min} plates{isPreset ? " for a classic" : ""}. Order at least a day ahead.</p>
              <div className="mt-6">
                <Stepper big value={plates} min={min} max={2000} label="plates" onChange={(n) => s.set({ plates: n })} disabledMinusReason={`Minimum ${min} plates`} />
              </div>
              <div className="mt-8">
                <BulkPrice mode="thali" units={plates} unitOnline={bulk.unitOnline} unitFinal={bulk.unitFinal} tier={bulk.tier} capped={bulk.capped} unitWord="plate" />
              </div>
              <label className="block mt-8">
                <span className="font-semibold">Name this thali (optional)</span>
                <input
                  value={h ? s.thaliName : ""}
                  maxLength={30}
                  onChange={(e) => s.set({ thaliName: e.target.value })}
                  placeholder="e.g. Office Friday plate"
                  className="mt-2 w-full h-12 rounded-2xl px-4 bg-white outline-none focus:ring-2 focus:ring-ink"
                />
              </label>
            </div>
            <p className="text-sm text-mute">
              Calories are rough estimates (~), for a thali portion. Prices exclude GST.{" "}
              <Link href="/catering/" className="underline font-semibold text-ink">
                Prefer a buffet-style spread instead?
              </Link>
            </p>
          </div>
        </section>
      </div>

      {/* Sticky order bar */}
      <div className="sticky bottom-0 z-40 bg-ink text-white on-dark">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-3 flex items-center gap-4">
          <div className="min-w-0">
            <p className="text-xs md:text-sm text-white/80 truncate">
              {plates} plates · {entries.length ? `${entries.length} items per plate` : "plate is empty"}
            </p>
            <p className="display text-2xl md:text-3xl text-yellow">
              <Odometer value={bulk.total} prefix="₹" />
            </p>
          </div>
          <button className="btn btn-red ml-auto" disabled={!canAdd} onClick={addToCart} aria-describedby="add-why">
            {s.editing ? "Update cart" : "Add to cart"} →
          </button>
          <span id="add-why" className="sr-only">
            {!thali.mains.length ? "Add at least one katori first." : plates < min ? `Minimum ${min} plates.` : ""}
          </span>
        </div>
        {!thali.mains.length && entries.length > 0 && <p className="text-center text-xs text-yellow pb-2">Add at least one katori (main) to continue.</p>}
      </div>

      {toast && (
        <div role="status" className="fixed z-[60] left-1/2 -translate-x-1/2 bottom-24 w-[min(92vw,520px)] bg-yellow text-ink rounded-3xl p-4 shadow-2xl pop">
          <p className="font-bold">{toast.text}</p>
          {toast.actions && (
            <div className="flex flex-wrap gap-2 mt-3">
              {toast.actions.map((a) => (
                <button key={a.label} className="chip" onClick={() => { a.run(); setToast(null); }}>
                  {a.label}
                </button>
              ))}
              <button className="chip" onClick={() => setToast(null)}>Keep as is</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PlateStats({ perPlate, kcal, isPreset, wasPreset, min }: { perPlate: number; kcal: number; isPreset: boolean; wasPreset: boolean; min: number }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div>
        <p className="text-sm text-white font-semibold">Per plate</p>
        <p className="display text-6xl text-yellow">
          <Odometer value={perPlate} prefix="₹" />
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm text-white font-semibold">Energy</p>
        <p className="display text-3xl">
          ~<Odometer value={kcal} /> <span className="text-xl">kcal</span>
        </p>
        <p className="text-xs text-white/80">estimate</p>
      </div>
      {isPreset && <span className="absolute top-24 right-10 rotate-6 bg-yellow text-ink rounded-2xl px-4 py-2 font-bold pop">Classic · min {min} plates</span>}
      {wasPreset && <span className="absolute top-24 right-10 bg-ink text-yellow rounded-2xl px-4 py-2 font-bold pop">Now a custom thali</span>}
    </div>
  );
}

function Plate({ slots, onRemove }: { slots: Partial<Record<SlotKey, { id: string; qty: number }>>; onRemove: (k: SlotKey) => void }) {
  return (
    <div className="absolute inset-0">
      {/* steel thali */}
      <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle at 35% 30%, #fbfbfb 0%, #d9dcdf 45%, #b9bec4 70%, #9aa1a8 100%)", boxShadow: "0 30px 60px rgba(0,0,0,.35), inset 0 0 0 10px rgba(255,255,255,.35)" }} />
      <div className="absolute inset-[7%] rounded-full" style={{ background: "radial-gradient(circle at 40% 35%, #f4f5f6, #cfd3d7)", boxShadow: "inset 0 4px 14px rgba(0,0,0,.18)" }} />
      {(Object.keys(SLOT_POS) as SlotKey[]).map((k) => {
        const p = SLOT_POS[k];
        const v = slots[k];
        const d = v ? DISH_BY_ID[v.id] : null;
        return (
          <div key={k} data-slot={k} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.r * 2}%`, height: `${p.r * 2}%` }}>
            {d ? (
              <button onClick={() => onRemove(k)} className="group relative w-full h-full rounded-full pop" aria-label={`Remove ${d.displayName}`} style={{ boxShadow: "0 6px 14px rgba(0,0,0,.28), 0 0 0 5px #e7e9eb" }}>
                <div className="w-full h-full rounded-full overflow-hidden">
                  <DishImage dish={d} rounded="rounded-full" className="text-[11px]" />
                </div>
                {v!.qty > 1 && <span className="absolute -top-1 -right-1 bg-ink text-yellow text-xs font-bold rounded-full w-6 h-6 grid place-items-center">×{v!.qty}</span>}
                <span className="absolute inset-0 rounded-full bg-ink/70 text-white text-xs font-bold grid place-items-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition">Remove</span>
                <span className="absolute left-1/2 -translate-x-1/2 -bottom-6 whitespace-nowrap text-[11px] font-bold text-ink bg-white/85 rounded-full px-2 max-w-[160%] truncate">{d.displayName}</span>
              </button>
            ) : (
              <div className="w-full h-full rounded-full border-[3px] border-dashed border-ink/25 grid place-items-center">
                <span className="text-[11px] font-bold text-ink/45 uppercase tracking-wide">{p.label}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MiniPlate({ slots, onRemove }: { slots: Partial<Record<SlotKey, { id: string; qty: number }>>; onRemove: (k: SlotKey) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar py-1" tabIndex={0} role="group" aria-label="Your plate">
      {(Object.keys(SLOT_POS) as SlotKey[]).map((k) => {
        const v = slots[k];
        const d = v ? DISH_BY_ID[v.id] : null;
        return (
          <div key={k} data-slot={k} className="shrink-0 w-14 h-14 rounded-full relative">
            {d ? (
              <button onClick={() => onRemove(k)} aria-label={`Remove ${d.displayName}`} className="w-full h-full rounded-full overflow-hidden ring-[3px] ring-white pop">
                <DishImage dish={d} rounded="rounded-full" className="text-[8px]" />
                {v!.qty > 1 && <span className="absolute -top-1 -right-1 bg-yellow text-ink text-[10px] font-bold rounded-full w-5 h-5 grid place-items-center">×{v!.qty}</span>}
              </button>
            ) : (
              <div className="w-full h-full rounded-full border-2 border-dashed border-white/70 grid place-items-center text-[9px] font-bold uppercase text-white">{SLOT_POS[k].label}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function DishCard({
  dish, selected, onToggle, qty, maxQty, onQty,
}: { dish: Dish; selected: boolean; onToggle: (d: Dish, img: HTMLElement | null) => void; qty: number | null; maxQty: number; onQty: (n: number) => void }) {
  const img = useRef<HTMLDivElement>(null);
  const each = thaliItemOnline(dish);
  return (
    <li className={`relative rounded-3xl bg-white transition ${selected ? "selected-ring bg-yellow-soft/40" : "shadow-[inset_0_0_0_1.5px_rgba(20,20,20,.12)] hover:shadow-[inset_0_0_0_2px_#141414]"}`}>
      <button onClick={() => onToggle(dish, img.current)} aria-pressed={selected} className="w-full text-left flex items-center gap-4 p-3 pr-4 min-h-[96px]">
        <div ref={img} className="relative w-20 h-20 shrink-0 rounded-full overflow-hidden">
          <DishImage dish={dish} rounded="rounded-full" className="text-[13px]" />
        </div>
        {selected && <span className="absolute left-[68px] top-3 w-7 h-7 rounded-full bg-yellow text-ink grid place-items-center font-black shadow pop" aria-hidden="true">✓</span>}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <VegMark diet={dish.diet} size={14} />
            {dish.bestseller && <span className="text-[10px] font-bold uppercase tracking-wide bg-red text-white rounded-full px-2 py-0.5">Bestseller</span>}
          </span>
          <span className="block font-bold leading-snug mt-1">{dish.displayName}</span>
          <span className="block text-sm text-mute mt-0.5 num">
            {each == null ? <span className="text-red-deep font-semibold">Price coming soon</span> : <>+{inr(each)}{dish.group === "breads" || dish.group === "desserts" ? " each" : ""}</>} · ~{kcalOf(dish)} kcal
          </span>
        </span>
      </button>
      {selected && qty != null && (
        <div className="px-4 pb-3 -mt-1 flex items-center justify-between">
          <span className="text-sm font-semibold">Pieces per plate</span>
          <Stepper value={qty} min={1} max={maxQty} label={`${dish.displayName} pieces`} onChange={onQty} />
        </div>
      )}
    </li>
  );
}
