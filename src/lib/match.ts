// Quick Match: rule-based, data-only suggestions. Bestsellers first, then cheaper options, within budget.
import { DISHES, dishByName, type Dish, type BuilderGroup } from "./menu";
import { priceThali, emptyThali, type Thali } from "./thali";
import { priceUnits, priceSpread, online, thaliBase } from "./pricing";
import { defaultPortion, suggest, type Line } from "./serving";
import { DISH_BY_ID } from "./menu";

const inThali = (d: Dish) => !["rumali-rolls", "platters"].includes(d.categoryId);
const byValue = (a: Dish, b: Dish) => Number(b.bestseller) - Number(a.bestseller) || (thaliBase(a) ?? 0) - (thaliBase(b) ?? 0);
const pick = (g: BuilderGroup, veg: boolean, filter: (d: Dish) => boolean = () => true) =>
  DISHES.filter((d) => d.group === g && (!veg || d.diet === "veg") && filter(d) && thaliBase(d) != null).sort(byValue);

/** A plate that fits the per-plate budget (after the bulk tier for this many plates). */
export function matchThali(budget: number, plates: number, veg: boolean): Thali {
  const fits = (t: Thali) => priceUnits(priceThali(t, null).base, priceThali(t, null).unitOnline, plates).unitFinal <= budget;
  const t = emptyThali();
  const roti = dishByName("Tandoori Roti")!.id;
  const dal = dishByName("Dal Makhani")!.id;
  t.mains = [dal];
  t.bread = { id: roti, qty: 2 };
  // try to add, in order of value to the guest: a main, rice, a starter, a second main, a sweet
  const steps: ((x: Thali) => Thali | null)[] = [
    (x) => { const m = pick("mains", veg, (d) => d.id !== dal && inThali(d))[0]; return m ? { ...x, mains: [m.id, ...x.mains] } : null; },
    (x) => ({ ...x, rice: dishByName("Rice")!.id }),
    (x) => { const s = pick("starters", veg, inThali)[0]; return s ? { ...x, starter: s.id } : null; },
    (x) => { const m = pick("mains", veg, (d) => !x.mains.includes(d.id) && d.diet !== DISH_BY_ID[x.mains[0]].diet)[0] ?? pick("mains", veg, (d) => !x.mains.includes(d.id))[0]; return m && x.mains.length < 3 ? { ...x, mains: [x.mains[0], m.id, ...x.mains.slice(1)] } : null; },
    (x) => ({ ...x, dessert: { id: dishByName("Gulab Jamun")!.id, qty: 1 } }),
    (x) => (x.bread ? { ...x, bread: { id: dishByName("Butter Naan")!.id, qty: 2 } } : null),
  ];
  let cur = t;
  for (const step of steps) {
    const next = step(cur);
    if (next && fits(next)) cur = next;
  }
  return cur;
}

/** A spread for N guests that keeps the per-guest price under the budget. */
export function matchSpread(budget: number, vegGuests: number, nonvegGuests: number): Line[] {
  const veg = nonvegGuests === 0;
  const want: Dish[] = [];
  const add = (d?: Dish) => d && !want.includes(d) && want.push(d);
  const candidates: (Dish | undefined)[] = [
    pick("mains", true).find((d) => /paneer/i.test(d.name)),
    dishByName("Dal Makhani"),
    dishByName("Tandoori Roti"),
    dishByName("Rice"),
    veg ? undefined : pick("mains", false, (d) => d.diet === "nonveg" && d.categoryId === "indian-curries")[0],
    pick("starters", true, (d) => d.categoryId === "tandoori-delight")[0],
    veg ? undefined : pick("starters", false, (d) => d.diet === "nonveg" && d.categoryId === "tandoori-delight")[0],
    dishByName("Butter Naan"),
    dishByName("Gulab Jamun"),
  ];
  const price = (ds: Dish[]) => {
    const lines = suggest(ds.map((d) => ({ dishId: d.id, portion: defaultPortion(d), qty: 1, edited: false })), DISH_BY_ID, vegGuests, nonvegGuests);
    let store = 0, onl = 0;
    for (const l of lines) { const b = DISH_BY_ID[l.dishId].portions.find((p) => p.key === l.portion)!.base ?? 0; store += b * l.qty; onl += (online(b) ?? 0) * l.qty; }
    return { lines, per: priceSpread(store, onl, vegGuests + nonvegGuests).perGuest };
  };
  for (const c of candidates) {
    if (!c) continue;
    const trial = [...want, c];
    // the first three (curry, dal, bread) always go in; the rest only if they fit
    if (want.length < 3 || price(trial).per <= budget) add(c);
  }
  // one bread only: if naan made it in, it replaces the roti
  const naan = dishByName("Butter Naan"), roti = dishByName("Tandoori Roti");
  const final = naan && want.includes(naan) ? want.filter((d) => d !== roti) : want;
  return price(final).lines;
}

export const BUDGET = { min: 150, max: 1200, step: 25 };
