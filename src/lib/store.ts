"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";
import type { Thali } from "./thali";
import { emptyThali } from "./thali";
import type { Line } from "./serving";

export type ThaliCartItem = { kind: "thali"; uid: string; name: string; presetId: string | null; thali: Thali; plates: number };
export type SpreadCartItem = {
  kind: "spread";
  uid: string;
  name: string;
  occasion: string;
  vegGuests: number;
  nonvegGuests: number;
  lines: Line[];
};
export type CartItem = ThaliCartItem | SpreadCartItem;

export type Checkout = {
  slotMs: number | null;
  name: string;
  phone: string;
  address: string;
  landmark: string;
  pincode: string;
  notes: string;
  company: string;
  gstin: string;
  distanceKm: number | null;
};

type State = {
  // Thali designer draft
  thali: Thali;
  presetId: string | null;
  plates: number;
  thaliName: string;
  vegOnly: boolean;
  // Spread builder draft
  spread: { occasion: string; vegGuests: number; nonvegGuests: number; lines: Line[]; slotMs: number | null };
  // Cart + checkout
  cart: CartItem[];
  checkout: Checkout;
  editing: string | null; // uid of a cart item loaded back into a builder
  set: (p: Partial<State>) => void;
  setThali: (t: Thali, keepPreset?: boolean) => void;
  setSpread: (p: Partial<State["spread"]>) => void;
  setCheckout: (p: Partial<Checkout>) => void;
  addToCart: (i: CartItem) => void;
  updateCart: (uid: string, p: Partial<CartItem>) => void;
  removeFromCart: (uid: string) => void;
  clearCart: () => void;
};

export const uid = () => Math.random().toString(36).slice(2, 9);

export const useStore = create<State>()(
  persist(
    (set) => ({
      thali: emptyThali(),
      presetId: null,
      plates: 10,
      thaliName: "",
      vegOnly: false,
      spread: { occasion: "", vegGuests: 20, nonvegGuests: 20, lines: [], slotMs: null },
      cart: [],
      checkout: { slotMs: null, name: "", phone: "", address: "", landmark: "", pincode: "", notes: "", company: "", gstin: "", distanceKm: null },
      editing: null,
      set: (p) => set(p),
      setThali: (t) => set({ thali: t }),
      setSpread: (p) => set((s) => ({ spread: { ...s.spread, ...p } })),
      setCheckout: (p) => set((s) => ({ checkout: { ...s.checkout, ...p } })),
      addToCart: (i) =>
        set((s) => (s.cart.some((c) => c.uid === i.uid) ? { cart: s.cart.map((c) => (c.uid === i.uid ? i : c)) } : { cart: [...s.cart, i] })),
      updateCart: (id, p) => set((s) => ({ cart: s.cart.map((c) => (c.uid === id ? ({ ...c, ...p } as CartItem) : c)) })),
      removeFromCart: (id) => set((s) => ({ cart: s.cart.filter((c) => c.uid !== id) })),
      clearCart: () => set({ cart: [] }),
    }),
    { name: "oberois-v1", version: 1 },
  ),
);

/** Avoid hydration mismatches: render persisted values only after mount. */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
