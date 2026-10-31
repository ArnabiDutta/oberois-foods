// The ONLY place prices are calculated. Components never read menu.json prices directly.
import config from "@data/pricing.config.json";
import { type Dish, type PortionKey, portionOf } from "./menu";

const MULT = config.online_markup.multiplier; // 1.5, owner decision
const ROUND = config.online_markup.round_up_to_nearest; // 5
const FLOOR = config.no_loss_floor.min_multiple_of_store_price; // 1.2, ASSUMPTION A-P3
const TP = config.thali_portions;

export type Tier = { min_units: number; label: string; flat_off_per_unit: number };
export type Mode = "thali" | "spread";
export const TIERS_BY_MODE: Record<Mode, Tier[]> = { thali: config.bulk_tiers.thali, spread: config.bulk_tiers.spread };
export const TIERS: Tier[] = TIERS_BY_MODE.thali;

export const roundUp = (n: number, step = ROUND) => Math.ceil(n / step) * step;

/** Online price for a store (printed) price. Null stays null ("price coming soon"). */
export const online = (base: number | null): number | null => (base == null ? null : roundUp(base * MULT));

export const dishPrice = (d: Dish, portion: PortionKey) => online(portionOf(d, portion).base);

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export function tierFor(units: number, mode: Mode = "thali"): Tier {
  const list = TIERS_BY_MODE[mode];
  let t = list[0];
  for (const x of list) if (units >= x.min_units) t = x;
  return t;
}
export function nextTier(units: number, mode: Mode = "thali"): Tier | null {
  return TIERS_BY_MODE[mode].find((x) => x.min_units > units) ?? null;
}

// ---------- Thali (katori) portions ----------
/** Reference price used to size a katori: single, else half, else 5pc, else full, else qtr. */
function refBase(d: Dish): number | null {
  for (const k of ["single", "half", "5pc", "full", "qtr"] as PortionKey[]) {
    const p = d.portions.find((x) => x.key === k);
    if (p && p.base != null) return p.base;
  }
  return null;
}

/** Store-price (base) value of ONE thali portion of a dish. */
export function thaliBase(d: Dish): number | null {
  const r = refBase(d);
  if (r == null) return null;
  switch (d.group) {
    case "mains":
      return r * TP.main_factor;
    case "starters":
      return r * TP.starter_factor;
    case "rice":
      return r * TP.rice_factor;
    default: // breads, desserts: per piece at menu price
      return r;
  }
}

/** What a dish adds to one plate online (unrounded, for display). */
export const thaliItemOnline = (d: Dish, qty = 1) => {
  const b = thaliBase(d);
  return b == null ? null : Math.round(b * qty * MULT);
};

// ---------- Discount maths with the no-loss guard ----------
export type Priced = {
  units: number;
  unitBase: number; // store-price value of one unit
  unitOnline: number; // small-order online price of one unit (what the strike-through shows)
  tier: Tier;
  flatOffWanted: number; // tier amount per unit
  flatOff: number; // per unit, after the floor cap
  capped: boolean;
  unitFinal: number;
  subtotal: number; // units * unitOnline
  discount: number; // units * flatOff
  total: number;
  floorUnit: number;
};

export function priceUnits(unitBase: number, unitOnline: number, units: number): Priced {
  const tier = tierFor(units);
  const floorUnit = Math.ceil(unitBase * FLOOR);
  const room = Math.max(0, unitOnline - floorUnit);
  const flatOff = Math.min(tier.flat_off_per_unit, room);
  const unitFinal = unitOnline - flatOff;
  return {
    units,
    unitBase,
    unitOnline,
    tier,
    flatOffWanted: tier.flat_off_per_unit,
    flatOff,
    capped: flatOff < tier.flat_off_per_unit,
    unitFinal,
    subtotal: unitOnline * units,
    discount: flatOff * units,
    total: unitFinal * units,
    floorUnit,
  };
}

/** A spread: priced as a whole, discounted per guest, never below the floor on the store-price total. */
export function priceSpread(storeTotal: number, onlineTotal: number, guests: number) {
  const tier = tierFor(guests, "spread");
  const floorTotal = Math.ceil(storeTotal * FLOOR);
  const room = Math.max(0, onlineTotal - floorTotal);
  const wanted = tier.flat_off_per_unit * guests;
  const discount = Math.min(wanted, room);
  return {
    tier,
    wanted,
    discount,
    capped: discount < wanted,
    subtotal: onlineTotal,
    total: onlineTotal - discount,
    perGuest: guests ? (onlineTotal - discount) / guests : 0,
    perGuestBefore: guests ? onlineTotal / guests : 0,
    floorTotal,
  };
}

export const FLOOR_MULTIPLE = FLOOR;
export const MARKUP = MULT;
