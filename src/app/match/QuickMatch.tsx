"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import config from "@data/pricing.config.json";
import { DISH_BY_ID, portionOf } from "@/lib/menu";
import { inr, online, priceSpread, priceUnits } from "@/lib/pricing";
import { BUDGET, matchSpread, matchThali } from "@/lib/match";
import { qtyLabel } from "@/lib/serving";
import { priceThali, thaliEntries } from "@/lib/thali";
import { useStore } from "@/lib/store";
import { Odometer, Stepper, VegMark } from "@/components/ui";

const OCC = [
  { id: "Office lunch", line: "Clean, filling plates for the team.", emoji: "💼" },
  { id: "Birthday", line: "Tandoor starters and the big curries.", emoji: "🎂" },
  { id: "Pooja", line: "All-veg suggestions.", emoji: "🪔", veg: true },
  { id: "House party", line: "Starters-heavy, easy to share.", emoji: "🏠" },
  { id: "Festival", line: "Diwali, Lohri, Christmas, New Year.", emoji: "✨" },
  { id: "Just a big dinner", line: "Family's coming over. Feed them well.", emoji: "🍽️" },
];
const MIN_GUESTS = config.ordering_modes.custom_spread.min_guests;
const MIN_PLATES = config.ordering_modes.custom_thali.min_plates;

export function QuickMatch() {
  const router = useRouter();
  const s = useStore();
  const [step, setStep] = useState(0);
  const [occ, setOcc] = useState<string>("");
  const [veg, setVeg] = useState(15);
  const [nonveg, setNonveg] = useState(15);
  const [budget, setBudget] = useState(450);
  const guests = veg + nonveg;

  const thali = useMemo(() => matchThali(budget, Math.max(guests, MIN_PLATES), nonveg === 0), [budget, guests, nonveg]);
  const tp = priceThali(thali, null);
  const tb = priceUnits(tp.base, tp.unitOnline, Math.max(guests, MIN_PLATES));
  const lines = useMemo(() => matchSpread(budget, veg, nonveg), [budget, veg, nonveg]);
  const sp = useMemo(() => {
    let store = 0, onl = 0;
    for (const l of lines) { const b = portionOf(DISH_BY_ID[l.dishId], l.portion).base ?? 0; store += b * l.qty; onl += (online(b) ?? 0) * l.qty; }
    return priceSpread(store, onl, guests);
  }, [lines, guests]);

  const openThali = () => {
    s.set({ thali, presetId: null, plates: Math.max(guests, MIN_PLATES), thaliName: occ ? `${occ} thali` : "", editing: null });
    router.push("/build/");
  };
  const openSpread = () => {
    s.set({ spread: { occasion: occ === "Just a big dinner" ? "Other" : occ, vegGuests: veg, nonvegGuests: nonveg, lines, slotMs: null }, editing: null });
    router.push("/catering/");
  };

  const pct = ((budget - BUDGET.min) / (BUDGET.max - BUDGET.min)) * 100;

  return (
    <div className="bg-red text-white on-dark min-h-[calc(100dvh-68px)]">
      <div className="mx-auto max-w-[1100px] px-4 md:px-8 py-10 md:py-16">
        <div className="flex items-center gap-2" role="img" aria-label={`Step ${step + 1} of 4`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-2.5 rounded-full transition-all duration-300 ${i === step ? "w-10 bg-yellow" : i < step ? "w-2.5 bg-yellow" : "w-2.5 bg-white/30"}`} />
          ))}
          {step > 0 && <button onClick={() => setStep(step - 1)} className="ml-auto font-bold underline underline-offset-4">← Back</button>}
        </div>

        {step === 0 && (
          <section key="s0" className="rise">
            <h1 className="display text-6xl md:text-8xl mt-8">What&rsquo;s the occasion?</h1>
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {OCC.map((o) => (
                <button
                  key={o.id}
                  aria-pressed={occ === o.id}
                  onClick={() => { setOcc(o.id); if (o.veg) setNonveg(0); setStep(1); }}
                  className={`text-left rounded-[28px] p-6 min-h-[160px] transition active:scale-[.98] ${occ === o.id ? "bg-yellow text-ink" : "bg-white text-ink hover:-translate-y-1"}`}
                >
                  <span className="text-4xl" aria-hidden="true">{o.emoji}</span>
                  <span className="block display text-3xl mt-3">{o.id}</span>
                  <span className="block mt-1 text-mute">{o.line}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 1 && (
          <section key="s1" className="rise">
            <h1 className="display text-6xl md:text-8xl mt-8">How many, and who?</h1>
            <div className="mt-10 grid md:grid-cols-2 gap-4">
              <div className="rounded-[32px] bg-white text-ink p-6 md:p-8">
                <p className="flex items-center gap-2 font-bold text-lg"><VegMark diet="veg" /> Veg guests</p>
                <div className="mt-4"><Stepper big value={veg} max={1500} label="veg guests" onChange={setVeg} /></div>
              </div>
              <div className="rounded-[32px] bg-white text-ink p-6 md:p-8">
                <p className="flex items-center gap-2 font-bold text-lg"><VegMark diet="nonveg" /> Non-veg guests</p>
                <div className="mt-4"><Stepper big value={nonveg} max={1500} label="non-veg guests" onChange={setNonveg} /></div>
                {occ === "Pooja" && <p className="mt-3 text-sm text-mute">Set to 0 for a pooja. Change it if you like.</p>}
              </div>
            </div>
            <button className="btn btn-yellow text-lg px-8 mt-10" disabled={guests < 1} onClick={() => setStep(2)}>Next →</button>
          </section>
        )}

        {step === 2 && (
          <section key="s2" className="rise">
            <h1 className="display text-6xl md:text-8xl mt-8">Budget per plate?</h1>
            <p className="mt-3 text-white text-lg">Drag the slider. We&rsquo;ll fit the best food under it, with bulk savings already counted.</p>
            <div className="mt-14 relative">
              <div className="absolute -top-14 -translate-x-1/2 bg-yellow text-ink rounded-2xl px-4 py-2 display text-3xl num pointer-events-none transition-[left] duration-75" style={{ left: `calc(${pct}% + ${(50 - pct) * 0.56}px)` }}>
                {inr(budget)}
              </div>
              <input
                type="range"
                min={BUDGET.min}
                max={BUDGET.max}
                step={BUDGET.step}
                value={budget}
                onChange={(e) => setBudget(+e.target.value)}
                aria-label="Budget per plate"
                aria-valuetext={`${inr(budget)} per plate`}
                className="budget-range w-full"
                style={{ ["--p" as string]: `${pct}%` }}
              />
              <div className="flex justify-between text-sm font-semibold text-white mt-2"><span>{inr(BUDGET.min)}</span><span>{inr(BUDGET.max)}</span></div>
            </div>
            <div className="mt-10 rounded-[32px] bg-white text-ink p-6 md:p-8">
              <p className="font-bold text-red-deep">What {inr(budget)} gets each guest</p>
              <p className="display text-3xl md:text-4xl mt-2">{thaliEntries(thali).map((e) => e.dish.displayName).join(" · ")}</p>
              <p className="mt-3 text-mute num">Thali at {inr(tb.unitFinal)} per plate for {Math.max(guests, MIN_PLATES)} plates.</p>
            </div>
            <button className="btn btn-yellow text-lg px-8 mt-10" onClick={() => setStep(3)}>Show my match →</button>
          </section>
        )}

        {step === 3 && (
          <section key="s3" className="rise">
            <h1 className="display text-6xl md:text-8xl mt-8">Here&rsquo;s your match.</h1>
            <p className="mt-3 text-white text-lg">Two ways to serve {guests} guests around {inr(budget)} a head. Open either one and change anything.</p>
            <div className="mt-10 grid lg:grid-cols-2 gap-5">
              <article className="rounded-[32px] bg-white text-ink p-6 md:p-8 flex flex-col">
                <p className="font-bold text-red-deep">One plate each</p>
                <h2 className="display text-4xl mt-1">The thali</h2>
                <ul className="mt-5 space-y-2 flex-1">
                  {thaliEntries(thali).map((e) => (
                    <li key={e.slot} className="flex items-center gap-2"><VegMark diet={e.dish.diet} size={13} /> {e.dish.displayName}{e.qty > 1 ? ` ×${e.qty}` : ""}</li>
                  ))}
                </ul>
                <p className="mt-6 display text-4xl num"><Odometer value={tb.unitFinal} prefix="₹" /> <span className="text-lg text-mute font-sans font-semibold tracking-normal">/ plate</span></p>
                <p className="text-sm text-mute">Why: bestsellers first, then whatever fits the budget.</p>
                <button className="btn btn-red mt-6" onClick={openThali}>Open in thali designer →</button>
              </article>
              <article className={`rounded-[32px] p-6 md:p-8 flex flex-col ${guests >= MIN_GUESTS ? "bg-yellow text-ink" : "bg-white/15 text-white"}`}>
                <p className={`font-bold ${guests >= MIN_GUESTS ? "" : "text-yellow"}`}>Buffet-style</p>
                <h2 className="display text-4xl mt-1">The spread</h2>
                {guests >= MIN_GUESTS ? (
                  <>
                    <ul className="mt-5 space-y-2 flex-1">
                      {lines.map((l) => { const d = DISH_BY_ID[l.dishId]; return (
                        <li key={l.dishId} className="flex items-center gap-2"><VegMark diet={d.diet} size={13} /> {d.displayName} <span className="text-ink/80 text-sm">· {qtyLabel(d, l.portion, l.qty)}</span></li>
                      ); })}
                    </ul>
                    <p className="mt-6 display text-4xl num"><Odometer value={sp.perGuest} prefix="₹" /> <span className="text-lg font-sans font-semibold tracking-normal">/ guest</span></p>
                    <p className="text-sm">Total {inr(sp.total)} for {guests} guests{sp.discount ? `, after ${inr(sp.discount)} bulk savings` : ""}.</p>
                    <button className="btn btn-ink mt-6" onClick={openSpread}>Open in spread builder →</button>
                  </>
                ) : (
                  <p className="mt-5">Spreads start at {MIN_GUESTS} guests. For {guests}, the thali is the way to go.</p>
                )}
              </article>
            </div>
            <button className="mt-8 font-bold underline underline-offset-4" onClick={() => setStep(2)}>Try another budget</button>
          </section>
        )}
      </div>
    </div>
  );
}
