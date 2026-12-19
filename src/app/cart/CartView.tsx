"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DISH_BY_ID } from "@/lib/menu";
import { inr } from "@/lib/pricing";
import { priceItem, cartTotals } from "@/lib/cart";
import { thaliEntries } from "@/lib/thali";
import { qtyLabel, suggest } from "@/lib/serving";
import { useHydrated, useStore, type CartItem } from "@/lib/store";
import { isSlotValid, slotLabel } from "@/lib/time";
import { FREE_KM, SHOP, deliveryVerdict, geocode, haversineKm } from "@/lib/geo";
import { orderMessages, orderRef, waLink } from "@/lib/whatsapp";
import { BulkPrice } from "@/components/BulkPrice";
import { DayPicker } from "@/components/DayPicker";
import { DishImage, Odometer, Stepper, VegMark } from "@/components/ui";

export function CartView() {
  const h = useHydrated();
  const s = useStore();
  const router = useRouter();
  const cart = h ? s.cart : [];
  const c = s.checkout;
  const t = cartTotals(cart);
  const [touched, setTouched] = useState(false);

  if (!h) return <div className="min-h-[60vh]" />;
  if (!cart.length)
    return (
      <div className="mx-auto max-w-[900px] px-4 md:px-8 py-24 text-center">
        <h1 className="display text-6xl md:text-8xl">Your cart is hungry.</h1>
        <p className="mt-4 text-lg text-mute">Plan a spread by guest count, or design one plate and multiply it.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/catering/" className="btn btn-red">Build a spread</Link>
          <Link href="/build/" className="btn btn-ink">Design a thali</Link>
          <Link href="/match/" className="btn btn-ghost">Quick Match</Link>
        </div>
      </div>
    );

  const phoneOk = /^[6-9]\d{9}$/.test(c.phone.replace(/\D/g, "").slice(-10));
  const errors = {
    slot: !isSlotValid(c.slotMs) ? "Pick a delivery day and time (at least 24 hours from now)." : "",
    name: !c.name.trim() ? "Tell us your name." : "",
    phone: !phoneOk ? "Enter a 10-digit Indian mobile number." : "",
    address: c.address.trim().length < 8 ? "Add the delivery address." : "",
  };
  const formOk = !Object.values(errors).some(Boolean);
  const canSend = formOk && !t.problems.length;

  const send = () => {
    setTouched(true);
    if (!canSend) {
      document.querySelector("[data-error='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const ref = orderRef();
    const msgs = orderMessages(ref, cart, { ...c, phone: c.phone.replace(/\D/g, "").slice(-10) });
    try {
      sessionStorage.setItem("oberois-last-order", JSON.stringify({ ref, msg: msgs[0], msgs, total: t.total, at: Date.now() }));
    } catch {}
    window.open(waLink(msgs[0]), "_blank", "noopener");
    router.push(`/order/?ref=${ref}`);
  };

  return (
    <div className="bg-white">
      <div className="bg-red text-white on-dark">
        <div className="mx-auto max-w-[1300px] px-4 md:px-8 pt-10 pb-10">
          <h1 className="display text-6xl md:text-8xl">Your order</h1>
          <p className="mt-3 text-lg text-white">Nothing is charged until we confirm it with you on WhatsApp.</p>
        </div>
      </div>
      <div className="mx-auto max-w-[1300px] px-4 md:px-8 py-12 grid lg:grid-cols-[1.45fr_1fr] gap-10">
        <div className="space-y-6 min-w-0">
          {t.priced.map(({ item, p }) => (
            <CartLine key={item.uid} item={item} p={p} />
          ))}
          <div className="flex flex-wrap gap-3">
            <Link href="/catering/" onClick={() => s.set({ editing: null })} className="btn btn-ghost">+ Add a spread</Link>
            <Link href="/build/" onClick={() => s.set({ editing: null })} className="btn btn-ghost">+ Add a thali</Link>
          </div>

          {/* Checkout */}
          <section aria-labelledby="when" className="rounded-[32px] bg-paper p-6 md:p-10 mt-10" data-error={touched && !!errors.slot}>
            <h2 id="when" className="display text-4xl md:text-5xl">When?</h2>
            <div className="mt-5"><DayPicker value={c.slotMs} onChange={(ms) => s.setCheckout({ slotMs: ms })} /></div>
            {c.slotMs && isSlotValid(c.slotMs) && <p className="mt-4 font-bold">Delivery: {slotLabel(c.slotMs)}</p>}
            {touched && errors.slot && <p className="mt-3 text-red-deep font-semibold">{errors.slot}</p>}
          </section>

          <section aria-labelledby="where" className="rounded-[32px] bg-paper p-6 md:p-10">
            <h2 id="where" className="display text-4xl md:text-5xl">Where?</h2>
            <p className="text-mute mt-1">Free delivery within {FREE_KM} km of the shop. Further away, we send it by Porter / Uber at actual cost and tell you the fee first.</p>
            <div className="mt-5 grid gap-4">
              <Field label="Delivery address" error={touched ? errors.address : ""}>
                <textarea rows={3} value={c.address} onChange={(e) => s.setCheckout({ address: e.target.value, distanceKm: null })} className="field py-3" autoComplete="street-address" />
              </Field>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Landmark (optional)"><input value={c.landmark} onChange={(e) => s.setCheckout({ landmark: e.target.value })} className="field" /></Field>
                <Field label="Pincode"><input inputMode="numeric" maxLength={6} value={c.pincode} onChange={(e) => s.setCheckout({ pincode: e.target.value.replace(/\D/g, ""), distanceKm: null })} className="field" autoComplete="postal-code" /></Field>
              </div>
              <DistanceCheck />
            </div>
          </section>

          <section aria-labelledby="you" className="rounded-[32px] bg-paper p-6 md:p-10">
            <h2 id="you" className="display text-4xl md:text-5xl">You</h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <Field label="Your name" error={touched ? errors.name : ""}><input value={c.name} onChange={(e) => s.setCheckout({ name: e.target.value })} className="field" autoComplete="name" /></Field>
              <Field label="Mobile (WhatsApp)" error={touched ? errors.phone : ""}><input inputMode="tel" value={c.phone} onChange={(e) => s.setCheckout({ phone: e.target.value })} className="field" autoComplete="tel" placeholder="98XXXXXXXX" /></Field>
              <Field label="Company (optional, for GST bill)"><input value={c.company} onChange={(e) => s.setCheckout({ company: e.target.value })} className="field" autoComplete="organization" /></Field>
              <Field label="GSTIN (optional)"><input value={c.gstin} maxLength={15} onChange={(e) => s.setCheckout({ gstin: e.target.value.toUpperCase() })} className="field" /></Field>
            </div>
            <Field label="Notes for the kitchen (optional)">
              <textarea rows={2} value={c.notes} onChange={(e) => s.setCheckout({ notes: e.target.value })} className="field py-3" placeholder="Less spicy, extra onions, serving time…" />
            </Field>
          </section>
        </div>

        {/* Summary */}
        <aside className="min-w-0 lg:sticky lg:top-24 self-start rounded-[32px] bg-ink text-white on-dark p-6 md:p-8">
          <h2 className="display text-3xl">Summary</h2>
          <ul className="mt-5 space-y-3">
            {t.priced.map(({ item, p }) => (
              <li key={item.uid} className="flex justify-between gap-3">
                <span className="text-white">{item.name} <span className="text-white/60">× {p.units} {p.unitWord}s</span></span>
                <span className="num font-semibold">{inr(p.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 pt-5 border-t border-white/15 space-y-2">
            <Row k="Subtotal" v={inr(t.subtotal)} />
            {t.discount > 0 && <Row k="Bulk savings" v={`−${inr(t.discount)}`} hl />}
            <Row k="Delivery" v={c.distanceKm == null ? `Free within ${FREE_KM} km` : c.distanceKm <= FREE_KM ? "Free" : "At actual cost"} />
            <Row k="GST" v="As applicable" />
          </div>
          <p className="mt-5 text-white/80">Total</p>
          <p className="display text-6xl text-yellow"><Odometer value={t.total} prefix="₹" /></p>
          {t.problems.length > 0 && (
            <ul className="mt-4 bg-yellow text-ink rounded-2xl p-4 text-sm font-semibold space-y-1" data-error="true">
              {t.problems.map((m) => <li key={m}>⚠ {m}</li>)}
            </ul>
          )}
          <button onClick={send} className={`btn w-full mt-6 text-lg bg-[#25D366] text-ink hover:bg-[#1ebe5a] ${canSend ? "" : "opacity-70"}`}>
            Confirm on WhatsApp
          </button>
          <p className="mt-3 text-sm text-white/80">This opens WhatsApp with your order typed out for 98113 37624. We reply to confirm, then share UPI details. No payment is taken on this site.</p>
          {touched && !formOk && <p className="mt-3 text-yellow font-semibold">Please fill the highlighted fields.</p>}
        </aside>
      </div>
    </div>
  );
}

function Row({ k, v, hl }: { k: string; v: string; hl?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-white/80">{k}</span>
      <span className={`num font-semibold ${hl ? "bg-yellow text-ink rounded-lg px-2" : ""}`}>{v}</span>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block mt-1" data-error={!!error}>
      <span className="font-semibold text-sm">{label}</span>
      <div className={`mt-1.5 rounded-2xl ${error ? "ring-2 ring-red" : ""}`}>{children}</div>
      {error && <span className="block mt-1 text-sm text-red-deep font-semibold">{error}</span>}
    </label>
  );
}

function DistanceCheck() {
  const s = useStore();
  const c = s.checkout;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const check = async () => {
    setErr("");
    setBusy(true);
    try {
      const r = await geocode(c.address, c.pincode);
      if (!r) setErr("We couldn't find that address on the map. No problem, we'll check it on WhatsApp.");
      else {
        s.setCheckout({ distanceKm: haversineKm(SHOP, r) });
        if (r.rough) setErr("We could only find your pincode, not the street, so this distance is rough. We'll double-check on WhatsApp.");
      }
    } catch {
      setErr("Map lookup didn't work just now. We'll check the distance on WhatsApp.");
    }
    setBusy(false);
  };
  const locate = () => {
    setErr("");
    if (!navigator.geolocation) return setErr("Location isn't available on this device.");
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { s.setCheckout({ distanceKm: haversineKm(SHOP, { lat: p.coords.latitude, lng: p.coords.longitude }) }); setBusy(false); },
      () => { setErr("Couldn't get your location. Try the address check instead."); setBusy(false); },
      { timeout: 10000 },
    );
  };
  const v = c.distanceKm != null ? deliveryVerdict(c.distanceKm) : null;
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ink" onClick={check} disabled={busy || c.address.trim().length < 5}>{busy ? "Checking…" : "Check delivery distance"}</button>
        <button type="button" className="btn btn-ghost" onClick={locate} disabled={busy}>Use my location</button>
      </div>
      {v && <p className={`mt-3 rounded-2xl p-4 font-semibold ${v.free ? "bg-veg/10" : "bg-yellow-soft"}`}>{v.free ? "✓ " : ""}{v.text}</p>}
      {err && <p className="mt-3 text-sm text-mute">{err}</p>}
      <p className="mt-2 text-xs text-mute">Straight-line distance, so it's approximate. The address check uses OpenStreetMap.</p>
    </div>
  );
}

function CartLine({ item, p }: { item: CartItem; p: ReturnType<typeof priceItem> }) {
  const s = useStore();
  const router = useRouter();
  const edit = () => {
    if (item.kind === "thali") {
      s.set({ thali: structuredClone(item.thali), presetId: item.presetId, plates: item.plates, thaliName: item.name, editing: item.uid });
      router.push("/build/");
    } else {
      s.set({ spread: { occasion: item.occasion, vegGuests: item.vegGuests, nonvegGuests: item.nonvegGuests, lines: item.lines, slotMs: s.checkout.slotMs }, editing: item.uid });
      router.push("/catering/");
    }
  };
  return (
    <article className={`rounded-[32px] p-6 md:p-8 shadow-[inset_0_0_0_2px_rgba(20,20,20,.1)] ${p.problems.length ? "ring-2 ring-yellow" : ""}`}>
      <div className="grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-3">
        {item.kind === "thali" ? (
          <div className="flex -space-x-4 shrink-0">
            {thaliEntries(item.thali).slice(0, 3).map((e) => (
              <div key={e.slot} className="w-14 h-14 rounded-full overflow-hidden ring-4 ring-white"><DishImage dish={e.dish} rounded="rounded-full" className="text-[10px]" /></div>
            ))}
          </div>
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-yellow grid place-items-center display text-2xl shrink-0" aria-hidden="true">{item.vegGuests + item.nonvegGuests}</div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-red-deep">{item.kind === "thali" ? (p.isPreset ? "Classic thali" : "Custom thali") : "Spread"}</p>
          <h3 className="display text-3xl">{item.name}</h3>
          <p className="text-mute text-sm mt-1">
            {item.kind === "thali"
              ? thaliEntries(item.thali).map((e) => (e.qty > 1 ? `${e.dish.displayName} ×${e.qty}` : e.dish.displayName)).join(" · ")
              : `${item.vegGuests} veg + ${item.nonvegGuests} non-veg guests · ${item.lines.length} dishes`}
          </p>
        </div>
        <div className="flex gap-1 shrink-0 col-span-2 sm:col-span-1">
          <button className="chip !min-h-10 !px-3 text-sm" onClick={edit}>Edit</button>
          <button className="chip !min-h-10 !px-3 text-sm" onClick={() => s.removeFromCart(item.uid)} aria-label={`Remove ${item.name}`}>✕</button>
        </div>
      </div>

      {item.kind === "thali" ? (
        <div className="mt-6 grid md:grid-cols-[auto_1fr] gap-8 items-start">
          <div>
            <p className="font-semibold mb-2">Plates</p>
            <Stepper big value={item.plates} min={p.min} max={2000} label={`plates of ${item.name}`} onChange={(n) => s.updateCart(item.uid, { plates: n })} disabledMinusReason={`Minimum ${p.min} plates`} />
            {p.isPreset && <p className="mt-2 text-sm font-semibold">Classic thali · minimum {p.min} plates</p>}
          </div>
          <BulkPrice mode="thali" units={item.plates} unitOnline={p.unitOnline} unitFinal={p.unitFinal} tier={p.tier} capped={p.capped} unitWord="plate" />
        </div>
      ) : (
        <div className="mt-6">
          <details className="group">
            <summary className="cursor-pointer font-semibold list-none flex items-center gap-2"><span className="group-open:rotate-90 transition">▸</span> See dishes</summary>
            <ul className="mt-3 space-y-1.5">
              {item.lines.map((l) => {
                const d = DISH_BY_ID[l.dishId];
                return (
                  <li key={l.dishId} className="flex items-center gap-2 text-sm">
                    <VegMark diet={d.diet} size={12} /> {d.displayName} <span className="text-mute">· {qtyLabel(d, l.portion, l.qty)}</span>
                  </li>
                );
              })}
            </ul>
          </details>
          <div className="mt-5 grid sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-semibold flex items-center gap-1.5"><VegMark diet="veg" size={12} /> Veg guests</p>
              <Stepper value={item.vegGuests} min={0} max={1500} label="veg guests" onChange={(n) => s.updateCart(item.uid, { vegGuests: n, lines: suggest(item.lines, DISH_BY_ID, n, item.nonvegGuests) })} />
            </div>
            <div>
              <p className="text-sm font-semibold flex items-center gap-1.5"><VegMark diet="nonveg" size={12} /> Non-veg guests</p>
              <Stepper value={item.nonvegGuests} min={0} max={1500} label="non-veg guests" onChange={(n) => s.updateCart(item.uid, { nonvegGuests: n, lines: suggest(item.lines, DISH_BY_ID, item.vegGuests, n) })} />
            </div>
          </div>
          <div className="mt-5 flex items-end flex-wrap gap-4">
            {p.discount > 0 && <span className="display text-2xl text-mute"><span className="strike">{inr(p.subtotal)}</span></span>}
            <span className={`display text-4xl ${p.discount > 0 ? "bg-yellow rounded-2xl px-3 py-1 pop" : ""}`} key={p.tier.label}><Odometer value={p.total} prefix="₹" /></span>
            {p.discount > 0 && <span className="font-semibold">{p.tier.label} price: −{inr(p.discount)}</span>}
          </div>
          <p className="text-sm text-mute mt-1 num">≈ {inr(p.unitFinal)} per guest · quantities re-size when guest counts change (edited dishes stay put)</p>
        </div>
      )}
      {p.problems.length > 0 && <p className="mt-4 text-sm font-bold text-red-deep">⚠ {p.problems.join(" · ")}</p>}
    </article>
  );
}
