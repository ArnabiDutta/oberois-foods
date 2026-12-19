import Link from "next/link";
import reviews from "@data/reviews.json";
import { DISHES } from "@/lib/menu";
import { inr, online } from "@/lib/pricing";
import { asset, BIZ, telHref } from "@/lib/site";
import { AppBadges } from "@/components/AppBadges";
import { DishImage, VegMark } from "@/components/ui";
import { SavingsDemo } from "@/components/SavingsDemo";
import { BestsellerActions } from "@/components/BestsellerActions";
import { MapEmbed } from "@/components/MapEmbed";
import { Reveal } from "@/components/Reveal";

export default function Home() {
  const best = DISHES.filter((d) => d.bestseller && d.group !== "presets" && d.group !== "boxes").sort((a, b) => Number(!!b.image) - Number(!!a.image)).slice(0, 10);
  return (
    <>
      {/* HERO */}
      <section className="relative bg-red text-white on-dark overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-full lg:w-[46%] opacity-25 lg:opacity-100" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/dishes/tandoor.webp")} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-red via-red/40 to-transparent" />
        </div>
        <div className="relative mx-auto max-w-[1400px] px-4 md:px-8 pt-14 md:pt-20 pb-16 md:pb-24">
          <p className="font-bold text-white rise">Defence Colony Flyover Market · New Delhi</p>
          <h1 className="display text-[clamp(3.6rem,11vw,10rem)] mt-4 max-w-[11ch]">
            <span className="block rise" style={{ animationDelay: "60ms" }}>Feeding 10</span>
            <span className="block rise" style={{ animationDelay: "120ms" }}>or <span className="text-yellow">500?</span></span>
          </h1>
          <p className="mt-6 text-xl md:text-2xl max-w-xl text-white rise" style={{ animationDelay: "180ms" }}>
            Plan a party&rsquo;s food in three minutes. Confirm on WhatsApp.
          </p>
          <div className="mt-12 grid md:grid-cols-2 gap-4 max-w-[900px]">
            <Link href="/catering/" className="group rounded-[32px] bg-white text-ink p-7 md:p-8 min-h-[230px] flex flex-col transition duration-300 hover:-translate-y-2 hover:shadow-[0_24px_48px_rgba(0,0,0,.25)] active:scale-[.98]">
              <span className="text-sm font-bold text-red-deep">For parties, pujas, office lunches</span>
              <span className="display text-5xl md:text-6xl mt-2">Build a Spread</span>
              <span className="mt-3 text-mute">Enter your guests. We size every dish.</span>
              <span className="mt-auto pt-6 font-bold inline-flex items-center gap-2">Start <span className="transition group-hover:translate-x-1.5">→</span></span>
            </Link>
            <Link href="/build/" className="group rounded-[32px] bg-yellow text-ink p-7 md:p-8 min-h-[230px] flex flex-col transition duration-300 hover:-translate-y-2 hover:shadow-[0_24px_48px_rgba(0,0,0,.25)] active:scale-[.98]">
              <span className="text-sm font-bold">One plate for everyone</span>
              <span className="display text-5xl md:text-6xl mt-2">Design a Thali</span>
              <span className="mt-3 text-ink/80">Make one plate, then multiply it.</span>
              <span className="mt-auto pt-6 font-bold inline-flex items-center gap-2">Start <span className="transition group-hover:translate-x-1.5">→</span></span>
            </Link>
          </div>
          <p className="mt-6 text-lg">
            Not sure? Try <Link href="/match/" className="font-bold underline underline-offset-4 decoration-yellow decoration-2">Quick Match</Link>.
          </p>
        </div>
      </section>

      {/* PROOF STRIP */}
      <section className="bg-ink text-white on-dark">
        <ul className="mx-auto max-w-[1400px] px-4 md:px-8 py-5 flex flex-wrap gap-x-10 gap-y-3 font-semibold">
          {reviews.ratings.map((r) => (
            <li key={r.source}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:text-yellow">
                <span className="text-yellow">★ {r.rating.toFixed(1)}</span> on {r.source} ({r.count.toLocaleString("en-IN")} ratings)
              </a>
            </li>
          ))}
          <li>No platform fee</li>
          <li>No packaging charge</li>
          <li>Free delivery within 3 km</li>
        </ul>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-24 md:py-36">
          <Reveal><h2 className="display text-6xl md:text-8xl max-w-[12ch]">Three steps. No phone tag.</h2></Reveal>
          <ol className="mt-16 grid md:grid-cols-[1fr_1.15fr_1fr] gap-10 md:gap-8">
            {[
              ["Tell us who's eating", "Guests, date and time. At least a day ahead."],
              ["Pick dishes", "We suggest quantities. Change anything."],
              ["Confirm on WhatsApp", "We confirm, then you pay by UPI."],
            ].map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.08} className={i === 1 ? "md:mt-24" : i === 2 ? "md:mt-48" : ""}>
                <span className="display text-[9rem] md:text-[11rem] leading-none text-red">{i + 1}</span>
                <h3 className="display text-3xl mt-2">{t}</h3>
                <p className="mt-2 text-lg text-mute max-w-sm">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="bg-paper">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 pt-24 md:pt-32">
          <div className="flex items-end justify-between gap-6">
            <h2 className="display text-6xl md:text-8xl">The ones people come back for.</h2>
            <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
              <Link href="/menu/#cat-meal-boxes" className="btn btn-yellow shrink-0 hidden md:inline-flex">Meal boxes · from ₹199 →</Link>
              <Link href="/menu/" className="btn btn-ink shrink-0 hidden md:inline-flex">Full menu →</Link>
            </div>
          </div>
          <p className="mt-4 text-mute md:hidden"><Link href="/menu/#cat-meal-boxes" className="font-bold underline">Meal boxes for the office →</Link></p>
        </div>
        <ul className="mt-12 pb-24 md:pb-32 flex gap-5 overflow-x-auto no-scrollbar snap-x px-4 md:px-8 xl:px-[max(2rem,calc((100vw-1400px)/2+2rem))]">
          {best.map((d) => {
            const from = Math.min(...d.portions.map((p) => online(p.base) ?? Infinity));
            return (
              <li key={d.id} className="snap-start shrink-0 w-[270px] md:w-[320px]">
                <div className="aspect-[4/5] rounded-[28px] overflow-hidden"><DishImage dish={d} rounded="rounded-[28px]" className="text-[44px]" /></div>
                <p className="mt-4 flex items-center gap-2 font-bold text-lg"><VegMark diet={d.diet} /> {d.displayName}</p>
                <p className="text-mute num">from {inr(from)}</p>
                <BestsellerActions dishId={d.id} />
              </li>
            );
          })}
        </ul>
      </section>

      {/* SAVINGS DEMO */}
      <section className="bg-ink text-white on-dark">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-24 md:py-36 grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <p className="font-bold text-yellow">Flat bulk savings</p>
            <h2 className="display text-6xl md:text-8xl mt-2">The more plates, the less each one costs.</h2>
            <p className="mt-6 text-xl text-white max-w-lg">Flat rupees off every plate. Slide to see.</p>
          </div>
          <SavingsDemo />
        </div>
      </section>

      {/* REVIEWS */}
      <section className="bg-paper">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-24 md:py-36">
          <Reveal><h2 className="display text-6xl md:text-8xl">What people say.</h2></Reveal>
          <div className="mt-14 grid lg:grid-cols-[1.5fr_1fr] gap-5">
            <Reveal as="figure" className="rounded-[32px] bg-red text-white p-8 md:p-12 flex flex-col min-h-[340px]">
              <blockquote className="display text-4xl md:text-6xl leading-[1.02]">&ldquo;{reviews.quotes[0].text}&rdquo;</blockquote>
              <figcaption className="mt-auto pt-8 text-white font-semibold">
                {reviews.quotes[0].author}, writing for{" "}
                <a href={reviews.quotes[0].url} target="_blank" rel="noopener noreferrer" className="underline">{reviews.quotes[0].source}</a>
              </figcaption>
            </Reveal>
            <div className="grid gap-5">
              {reviews.quotes.slice(2).map((q, i) => (
                <Reveal as="figure" key={q.text} delay={0.1 + i * 0.08} className="rounded-[32px] bg-white p-8">
                  <blockquote className="text-2xl font-semibold leading-snug">&ldquo;{q.text}&rdquo;</blockquote>
                  <figcaption className="mt-4 text-mute">
                    {q.author} on{" "}
                    <a href={q.url} target="_blank" rel="noopener noreferrer" className="underline">{q.source}</a>
                  </figcaption>
                </Reveal>
              ))}
              <Reveal delay={0.2} className="rounded-[32px] bg-ink text-white p-8 grid grid-cols-2 gap-6">
                {reviews.ratings.map((r) => (
                  <a key={r.source} href={r.url} target="_blank" rel="noopener noreferrer" className="group">
                    <span className="display text-6xl text-yellow num">{r.rating.toFixed(1)}</span>
                    <span className="block mt-1 text-white group-hover:text-white">{r.count.toLocaleString("en-IN")} ratings on {r.source}</span>
                  </a>
                ))}
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* STORE */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-24 md:py-36 grid lg:grid-cols-2 gap-12 items-center">
          <div className="rounded-[32px] overflow-hidden aspect-[4/3] bg-paper"><MapEmbed /></div>
          <div>
            <Reveal><h2 className="display text-6xl md:text-8xl">Find us under the flyover.</h2></Reveal>
            <p className="mt-6 text-2xl font-semibold">Shop 85, Defence Colony Flyover Market, Lajpat Nagar, New Delhi 110024</p>
            <p className="mt-3 text-lg text-mute">Near Jangpura metro. Takeaway and delivery.</p>
            <p className="mt-3 text-lg"><b>12 PM to 11:30 PM</b> · closed Tuesdays</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={BIZ.links.google_maps} target="_blank" rel="noopener noreferrer" className="btn btn-red">Directions</a>
              <a href={telHref(BIZ.phones[0])} className="btn btn-ink">Call 98113 37624</a>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-red text-white on-dark">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-24 md:py-32 text-center">
          <Reveal><h2 className="display text-[clamp(3rem,9vw,8rem)]">Let&rsquo;s feed your people.</h2></Reveal>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/catering/" className="btn btn-yellow text-lg px-8">Build a Spread</Link>
            <Link href="/build/" className="btn bg-white text-ink text-lg px-8">Design a Thali</Link>
            <Link href="/match/" className="btn btn-ghost text-lg px-8">Quick Match</Link>
          </div>
          <div className="mt-12 flex flex-col items-center gap-3">
            <span className="font-semibold text-white">Just one meal for yourself?</span>
            <AppBadges dark />
          </div>
        </div>
      </section>
    </>
  );
}
