// Prices every cart line through the pricing module and checks every rule.
import config from "@data/pricing.config.json";
import { DISH_BY_ID } from "./menu";
import { online, priceSpread, priceUnits } from "./pricing";
import { priceThali, thaliEntries, PRESET_COMPOSITION, sameThali } from "./thali";
import type { CartItem } from "./store";

const MODES = config.ordering_modes;

export function priceItem(i: CartItem) {
  if (i.kind === "thali") {
    const p = priceThali(i.thali, i.presetId);
    const isPreset = !!i.presetId && sameThali(i.thali, PRESET_COMPOSITION[i.presetId]);
    const min = isPreset ? MODES.special_thali_preset.min_plates : MODES.custom_thali.min_plates;
    const pr = priceUnits(p.base, p.unitOnline, i.plates);
    const problems: string[] = [];
    if (i.plates < min) problems.push(`Minimum ${min} plates`);
    if (p.missingPrice) problems.push("Has an item without a price yet");
    if (!thaliEntries(i.thali).length) problems.push("Empty plate");
    return { ...pr, isPreset, kcal: p.kcal, min, problems, units: i.plates, unitWord: "plate" };
  }
  const guests = i.vegGuests + i.nonvegGuests;
  let store = 0, onl = 0, missing = false;
  for (const l of i.lines) {
    const d = DISH_BY_ID[l.dishId];
    const base = d?.portions.find((p) => p.key === l.portion)?.base;
    if (base == null) { missing = true; continue; }
    store += base * l.qty;
    onl += (online(base) ?? 0) * l.qty;
  }
  const s = priceSpread(store, onl, guests);
  const problems: string[] = [];
  if (guests < MODES.custom_spread.min_guests) problems.push(`Minimum ${MODES.custom_spread.min_guests} guests`);
  if (missing) problems.push("Has an item without a price yet");
  if (!i.lines.length) problems.push("No dishes yet");
  return {
    units: guests, unitWord: "guest", subtotal: s.subtotal, discount: s.discount, total: s.total, capped: s.capped, tier: s.tier,
    unitOnline: s.perGuestBefore, unitFinal: s.perGuest, flatOff: guests ? s.discount / guests : 0, flatOffWanted: s.tier.flat_off_per_unit,
    isPreset: false, kcal: 0, min: MODES.custom_spread.min_guests, problems,
  };
}

export function cartTotals(cart: CartItem[]) {
  const priced = cart.map((c) => ({ item: c, p: priceItem(c) }));
  const subtotal = priced.reduce((s, x) => s + x.p.subtotal, 0);
  const discount = priced.reduce((s, x) => s + x.p.discount, 0);
  const problems = priced.flatMap((x) => x.p.problems.map((m) => `${x.item.name}: ${m}`));
  return { priced, subtotal, discount, total: subtotal - discount, problems };
}
