import business from "@data/business.json";
import { DISH_BY_ID, portionOf } from "./menu";
import { inr } from "./pricing";
import { slotLabel } from "./time";
import { thaliEntries } from "./thali";
import { cartTotals } from "./cart";
import type { CartItem, Checkout } from "./store";

export const WA_NUMBER = "91" + business.whatsapp;
export const waLink = (text: string) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

export function orderRef(nowMs = Date.now()) {
  const d = new Date(nowMs + 330 * 60_000);
  const ymd = `${String(d.getUTCDate()).padStart(2, "0")}${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `OB-${ymd}-${rand}`;
}

/** Full order summary, split into WhatsApp-safe parts (never drops dishes). */
export function orderMessages(ref: string, cart: CartItem[], c: Checkout): string[] {
  const t = cartTotals(cart);
  const L: string[] = [`*New order ${ref}*`, ""];
  for (const { item, p } of t.priced) {
    if (item.kind === "thali") {
      L.push(`🍽 ${item.name} × ${item.plates} plates @ ${inr(p.unitFinal)}`);
      L.push("   " + thaliEntries(item.thali).map((e) => (e.qty > 1 ? `${e.dish.displayName} ×${e.qty}` : e.dish.displayName)).join(", "));
    } else {
      L.push(`🥘 ${item.name}: ${item.vegGuests} veg + ${item.nonvegGuests} non-veg guests${item.occasion ? ` (${item.occasion})` : ""}`);
      for (const l of item.lines) {
        const d = DISH_BY_ID[l.dishId];
        if (!d) continue;
        const piece = d.group === "breads" || d.group === "desserts";
        const por = l.portion === "single" || piece ? "" : ` (${portionOf(d, l.portion).label})`;
        L.push(`   ${d.displayName}${por} × ${l.qty}${piece ? " pcs" : ""}`);
      }
    }
  }
  L.push("", `Subtotal ${inr(t.subtotal)}`);
  if (t.discount) L.push(`Bulk saving −${inr(t.discount)}`);
  L.push(`*Total ${inr(t.total)}* + GST as applicable`, "");
  if (c.slotMs) L.push(`📅 ${slotLabel(c.slotMs)}`);
  L.push(`👤 ${c.name} · ${c.phone}`);
  L.push(`📍 ${c.address}${c.landmark ? `, ${c.landmark}` : ""}${c.pincode ? ` ${c.pincode}` : ""}`);
  if (c.distanceKm != null) L.push(`   ~${c.distanceKm.toFixed(1)} km from shop`);
  if (c.company || c.gstin) L.push(`🧾 ${[c.company, c.gstin].filter(Boolean).join(" · ")}`);
  if (c.notes) L.push(`📝 ${c.notes}`);
  L.push("", "Please confirm. I understand nothing is charged until you confirm.");
  // Split on line boundaries at ~1500 chars so every part fits comfortably in a wa.me link.
  const parts: string[] = [];
  let cur: string[] = [];
  let len = 0;
  const flush = () => { if (cur.length) { parts.push(cur.join("\n")); cur = []; len = 0; } };
  for (const line of L) {
    const add = line.length + (cur.length ? 1 : 0);
    if (cur.length && len + add > 1500) flush();
    if (line.length > 1500) {
      for (let i = 0; i < line.length; i += 1500) { flush(); parts.push(line.slice(i, i + 1500)); }
      continue;
    }
    cur.push(line);
    len += add;
  }
  flush();
  if (parts.length > 1) return parts.map((p, i) => `(Part ${i + 1}/${parts.length})\n${p}`);
  return parts.length ? parts : [""];
}

/** Kept for any caller that wants a single message. */
export function orderMessage(ref: string, cart: CartItem[], c: Checkout) {
  return orderMessages(ref, cart, c).join("\n\n");
}
