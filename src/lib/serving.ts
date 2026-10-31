// Auto-quantity engine for Build Your Spread (CaterNinja model, Oberoi's menu units).
// Each dish is sized for its own audience: veg dishes for everyone, non-veg dishes for non-veg guests.
import rules from "@data/serving-rules.json";
import { type Dish, type PortionKey, type BuilderGroup } from "./menu";

type ServesMap = Record<string, Partial<Record<PortionKey, number>>>;
const S = rules.serves;
const PG = rules.per_guest;
const SPLIT = rules.nonveg_guest_split;

/** How many servings (or pieces, for starters/breads/desserts) one portion gives. */
export function servesPer(d: Dish, key: PortionKey): number {
  const by = (m: ServesMap) => m[d.name]?.[key];
  switch (d.group) {
    case "starters":
      if (d.categoryId === "rumali-rolls") return by(S.starter_pieces_by_name as ServesMap) ?? (S.roll_pieces as Record<string, number>)[key] ?? 2;
      return by(S.starter_pieces_by_name as ServesMap) ?? (S.portion_defaults as Record<string, number>)[key] ?? 4;
    case "mains":
      return by(S.mains_by_name as ServesMap) ?? (S.portion_defaults as Record<string, number>)[key] ?? 2;
    case "rice":
      return by(S.rice_by_name as ServesMap) ?? (S.portion_defaults as Record<string, number>)[key] ?? 2;
    case "breads":
      return 1; // one piece; bread_units_by_name weighs how filling it is
    case "desserts":
      return 1;
    default:
      return by(S.extras_by_name as ServesMap) ?? 2;
  }
}

const breadWeight = (d: Dish) => (S.bread_units_by_name as Record<string, number>)[d.name] ?? 1;

const targetPerGuest = (g: BuilderGroup) =>
  ({
    starters: PG.starters_pieces,
    mains: PG.mains_servings,
    breads: PG.breads_pieces,
    rice: PG.rice_servings,
    desserts: PG.dessert_pieces,
    extras: PG.extras_servings,
  })[g];

/** Largest portion is the default for bulk. */
export function defaultPortion(d: Dish): PortionKey {
  const order: PortionKey[] = ["full", "8pc", "single", "half", "5pc", "qtr"];
  return order.find((k) => d.portions.some((p) => p.key === k)) ?? d.portions[0].key;
}

export type Line = { dishId: string; portion: PortionKey; qty: number; edited: boolean };

/**
 * Suggest quantities for every non-edited line in one builder group.
 * Returns a new array; edited lines are left alone.
 */
export function suggest(lines: Line[], dishes: Record<string, Dish>, vegGuests: number, nonvegGuests: number): Line[] {
  const groups = new Map<BuilderGroup, Line[]>();
  for (const l of lines) {
    const d = dishes[l.dishId];
    if (!d || d.group === "presets") continue;
    const g = d.group as BuilderGroup;
    groups.set(g, [...(groups.get(g) ?? []), l]);
  }
  const out = new Map<Line, Line>();
  for (const [g, ls] of groups) {
    const per = targetPerGuest(g);
    const veg = ls.filter((l) => dishes[l.dishId].diet === "veg");
    const nv = ls.filter((l) => dishes[l.dishId].diet === "nonveg");
    let vegDemand: number, nvDemand: number;
    if (veg.length && nv.length) {
      vegDemand = vegGuests + nonvegGuests * SPLIT.veg_share;
      nvDemand = nonvegGuests * SPLIT.nonveg_share;
    } else if (veg.length) {
      vegDemand = vegGuests + nonvegGuests;
      nvDemand = 0;
    } else {
      vegDemand = 0;
      nvDemand = nonvegGuests;
    }
    const assign = (arr: Line[], demandGuests: number) => {
      if (!arr.length) return;
      const each = (demandGuests * per) / arr.length;
      for (const l of arr) {
        if (l.edited) continue;
        const d = dishes[l.dishId];
        const unit = servesPer(d, l.portion) * (g === "breads" ? breadWeight(d) : 1);
        out.set(l, { ...l, qty: Math.max(1, Math.ceil(each / unit)) });
      }
    };
    assign(veg, vegDemand);
    assign(nv, nvDemand);
  }
  return lines.map((l) => out.get(l) ?? l);
}

export function unitWord(d: Dish, key: PortionKey) {
  if (d.group === "breads") return "pcs";
  if (d.group === "desserts") return "pcs";
  if (key === "5pc" || key === "8pc") return "packs";
  return "plates";
}

/** "Full × 3", "× 92 pcs", "8 pc × 6": how a quantity reads in lists and messages. */
export function qtyLabel(d: Dish, key: PortionKey, qty: number) {
  if (d.group === "breads" || d.group === "desserts") return `× ${qty} pcs`;
  if (key === "single") return `× ${qty}`;
  return `${d.portions.find((p) => p.key === key)?.label ?? ""} × ${qty}`;
}
