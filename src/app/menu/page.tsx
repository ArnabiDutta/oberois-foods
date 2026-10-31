import type { Metadata } from "next";
import Link from "next/link";
import { MenuGrid } from "./MenuGrid";
import { MapEmbed } from "@/components/MapEmbed";
import { AppBadges } from "@/components/AppBadges";
import { asset, BIZ, PHONES, prettyPhone, telHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Menu & our story",
  description: "The full Oberoi's menu: tandoor, curries, tawa, rolls, breads and biryani, with online prices. Plus how to find the shop under the Defence Colony flyover.",
};

export default function MenuPage() {
  return (
    <>
      <section className="bg-yellow">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 pt-16 md:pt-24 pb-10">
          <p className="font-bold">Online menu · prices exclude GST</p>
          <h1 className="display text-[clamp(4rem,14vw,12rem)] mt-2">The Menu.</h1>
          <p className="mt-4 text-xl max-w-2xl">Everything comes off our tandoor and tawa, fresh. Tap + Spread or + Thali on any dish to start an order with it.</p>
        </div>
      </section>
      <MenuGrid />

      {/* STORY */}
      <section className="bg-ink text-white on-dark">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-24 md:py-36 grid lg:grid-cols-2 gap-14 items-center">
          <div className="rounded-[32px] overflow-hidden aspect-[4/5]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/dishes/tandoor.webp")} alt="Skewers of tikka and kebab around the coals of a tandoor" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-bold text-yellow">Our story</p>
            <h2 className="display text-6xl md:text-8xl mt-2">A tandoor under the flyover.</h2>
            <div className="mt-8 space-y-5 text-xl text-white max-w-xl">
              <p>Oberoi&rsquo;s is an open-air kitchen at the Defence Colony Flyover Market. No white tablecloths. Just a hot tandoor, a busy tawa and food people drive across Delhi for.</p>
              <p>We&rsquo;re best known for Bhatti Chicken and Butter Chicken, and we do quarter plates so you can try more. We stay open till 11:30 PM, every day except Tuesday.</p>
              <p>Now the same kitchen cooks for your parties, pujas and office lunches. Plan it here, confirm it on WhatsApp, and we&rsquo;ll bring it to your door.</p>
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/catering/" className="btn btn-yellow">Plan a party</Link>
              <Link href="/build/" className="btn btn-ghost">Design a thali</Link>
            </div>
          </div>
        </div>
      </section>

      {/* VISIT */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 py-24 md:py-36 grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="display text-6xl md:text-8xl">Visit us.</h2>
            <p className="mt-6 text-2xl font-semibold">Shop 85, Defence Colony Flyover Market, Lajpat Nagar, New Delhi 110024</p>
            <p className="mt-2 text-lg text-mute">About 400 m from Jangpura metro.</p>
            <table className="mt-8 text-lg">
              <tbody>
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (
                  <tr key={d} className={d === "Tuesday" ? "text-red font-bold" : ""}>
                    <th scope="row" className="text-left pr-8 py-1 font-semibold">{d}</th>
                    <td className="num">{d === "Tuesday" ? "Closed" : "12 PM to 11:30 PM"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="mt-8 flex flex-wrap gap-3">
              {PHONES.map((p) => (
                <li key={p}><a className="btn btn-ink num" href={telHref(p)}>{prettyPhone(p)}</a></li>
              ))}
            </ul>
            <p className="mt-6 text-mute">GPay, Paytm and cash at the shop · FSSAI Lic. No. {BIZ.fssai_license}</p>
            <div className="mt-8"><AppBadges /></div>
          </div>
          <div className="rounded-[32px] overflow-hidden min-h-[380px] bg-paper"><MapEmbed /></div>
        </div>
      </section>
    </>
  );
}
