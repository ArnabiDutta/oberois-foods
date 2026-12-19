"use client";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/menu";
import { dishPrice, inr } from "@/lib/pricing";
import { waLink } from "@/lib/whatsapp";
import { DishImage, VegMark } from "@/components/ui";
import { BestsellerActions } from "@/components/BestsellerActions";

export function MenuGrid() {
  const [vegOnly, setVegOnly] = useState(false);
  const [best, setBest] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(CATEGORIES[0].id);
  const cats = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        ...c,
        dishes: c.dishes.filter((d) => (!vegOnly || d.diet === "veg") && (!best || d.bestseller) && (!q || d.displayName.toLowerCase().includes(q.toLowerCase()))),
      })).filter((c) => c.dishes.length),
    [vegOnly, best, q],
  );
  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id.replace("cat-", ""))),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    document.querySelectorAll("[id^='cat-']").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [cats]);
  return (
    <>
      <div className="sticky top-[68px] z-30 bg-yellow/95 backdrop-blur border-b-2 border-ink">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-3 flex gap-2 overflow-x-auto no-scrollbar items-center">
          <button className="chip shrink-0" aria-pressed={vegOnly} onClick={() => setVegOnly(!vegOnly)}><VegMark diet="veg" size={13} /> Veg only</button>
          <button className="chip shrink-0" aria-pressed={best} onClick={() => setBest(!best)}>★ Bestsellers</button>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search the menu" className="shrink-0 w-36 h-11 rounded-full px-4 bg-white outline-none focus:ring-2 focus:ring-ink" />
          <span className="w-px h-8 bg-ink/20 shrink-0 mx-1" aria-hidden="true" />
          {cats.map((c) => (
            <a key={c.id} href={`#cat-${c.id}`} className={`chip shrink-0 ${active === c.id ? "!bg-red !text-white !shadow-none" : ""}`}>{c.name}</a>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-16 space-y-24">
        {cats.map((c, i) => (
          <section key={c.id} id={`cat-${c.id}`} className="scroll-mt-[150px]">
            <div className="flex items-baseline gap-4 border-b-[3px] border-ink pb-4">
              <span className="display text-3xl text-red num">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="display text-5xl md:text-7xl">{c.name}</h2>
              {c.isNew && <span className="bg-red text-white font-bold rounded-full px-3 py-1 text-sm self-center">New</span>}
            </div>
            <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {c.dishes.map((d) => (
                <li key={d.id} className="group rounded-[28px] bg-paper overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] overflow-hidden">
                    <div className="w-full h-full transition duration-500 group-hover:scale-[1.04]"><DishImage dish={d} rounded="rounded-none" className="text-[40px]" /></div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="flex items-start gap-2 font-bold text-lg leading-snug">
                      <span className="mt-1"><VegMark diet={d.diet} /></span>
                      <span>{d.displayName}{d.bestseller && <span className="ml-2 align-middle text-[10px] font-bold uppercase bg-red text-white rounded-full px-2 py-0.5">Bestseller</span>}</span>
                    </p>
                    {d.contents && <p className="text-sm text-mute mt-1">{d.contents.join(" · ")}</p>}
                    <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                      {d.portions.map((p) => {
                        const v = dishPrice(d, p.key);
                        return (
                          <div key={p.key}>
                            <dt className="text-[11px] font-bold uppercase text-mute">{p.key === "single" ? "Price" : p.label}</dt>
                            <dd className="display text-2xl num">{v == null ? "Soon" : inr(v)}</dd>
                          </div>
                        );
                      })}
                    </dl>
                    {d.group === "presets" ? (
                      <p className="mt-auto pt-3 text-sm font-semibold">Order a day ahead · min 5 plates</p>
                    ) : d.group === "boxes" ? (
                      <div className="mt-auto pt-4">
                        <p className="text-sm font-semibold">Minimum 10 boxes · 24 h notice</p>
                        <a href={waLink(`Hi Oberoi's! I'd like to order ${d.displayName} meal boxes. Quantity: ___ boxes. Date & time: ___`)} target="_blank" rel="noopener noreferrer" className="btn btn-red mt-3 w-full !min-h-11 text-sm">Order meal boxes</a>
                      </div>
                    ) : (
                      <div className="mt-auto"><BestsellerActions dishId={d.id} /></div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!cats.length && <p className="text-center text-xl text-mute">Nothing matches. Try clearing a filter.</p>}
      </div>
    </>
  );
}
