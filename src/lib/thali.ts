import calories from "@data/calorie-estimates.json";
import { DISH_BY_ID, PRESETS, dishByName, type Dish } from "./menu";
import { MARKUP, online, roundUp, thaliBase } from "./pricing";

export type Thali = {
  starter: string | null;
  mains: string[]; // up to 3 katoris
  bread: { id: string; qty: number } | null;
  rice: string | null;
  dessert: { id: string; qty: number } | null;
};

export const MAX_MAINS = 3; // ASSUMPTION A-M3: thali slot rules
export const MAX_BREAD = 4;
export const MAX_SWEET = 2;

export const emptyThali = (): Thali => ({ starter: null, mains: [], bread: null, rice: null, dessert: null });

const id = (name: string) => dishByName(name)?.id ?? null;

/** The two Classic Thalis (ASSUMPTION A-M2), as compositions in the designer. */
export const PRESET_COMPOSITION: Record<string, Thali> = Object.fromEntries(
  PRESETS.map((p) => {
    const veg = p.diet === "veg";
    const t: Thali = veg
      ? { starter: null, mains: [id("Shahi Paneer")!, id("Dal Makhani")!], bread: { id: id("Tandoori Roti")!, qty: 2 }, rice: id("Rice"), dessert: { id: id("Gulab Jamun")!, qty: 1 } }
      : { starter: id("Chicken Seekh Kabab"), mains: [id("Butter Chicken")!, id("Dal Makhani")!], bread: { id: id("Tandoori Roti")!, qty: 2 }, rice: id("Rice"), dessert: null };
    return [p.id, t];
  }),
);

export const sameThali = (a: Thali, b: Thali) => JSON.stringify(a) === JSON.stringify(b);

export function thaliEntries(t: Thali): { dish: Dish; qty: number; slot: string }[] {
  const out: { dish: Dish; qty: number; slot: string }[] = [];
  if (t.starter) out.push({ dish: DISH_BY_ID[t.starter], qty: 1, slot: "Starter" });
  t.mains.forEach((m, i) => out.push({ dish: DISH_BY_ID[m], qty: 1, slot: `Katori ${i + 1}` }));
  if (t.bread) out.push({ dish: DISH_BY_ID[t.bread.id], qty: t.bread.qty, slot: "Bread" });
  if (t.rice) out.push({ dish: DISH_BY_ID[t.rice], qty: 1, slot: "Rice" });
  if (t.dessert) out.push({ dish: DISH_BY_ID[t.dessert.id], qty: t.dessert.qty, slot: "Sweet" });
  return out.filter((e) => e.dish);
}

export function kcalOf(d: Dish) {
  const c = calories as { by_name: Record<string, number>; by_category: Record<string, number> };
  return c.by_name[d.name] ?? c.by_category[d.categoryId] ?? 200;
}

export type ThaliPrice = { base: number; unitOnline: number; kcal: number; missingPrice: boolean; isPreset: boolean };

/** Per-plate price. An untouched preset uses its own printed price; anything else is the sum of thali portions. */
export function priceThali(t: Thali, presetId: string | null): ThaliPrice {
  const entries = thaliEntries(t);
  const kcal = entries.reduce((s, e) => s + kcalOf(e.dish) * e.qty, 0);
  if (presetId && PRESET_COMPOSITION[presetId] && sameThali(t, PRESET_COMPOSITION[presetId])) {
    const base = DISH_BY_ID[presetId].portions[0].base ?? 0;
    return { base, unitOnline: online(base) ?? 0, kcal, missingPrice: false, isPreset: true };
  }
  let base = 0;
  let missing = false;
  for (const e of entries) {
    const b = thaliBase(e.dish);
    if (b == null) missing = true;
    else base += b * e.qty;
  }
  return { base, unitOnline: entries.length ? roundUp(base * MARKUP) : 0, kcal, missingPrice: missing, isPreset: false };
}

export const thaliIsValid = (t: Thali) => t.mains.length >= 1;
