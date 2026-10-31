import Link from "next/link";
import { BIZ, PHONES, prettyPhone, telHref } from "@/lib/site";
import { Wordmark } from "./ui";
import { AppBadges } from "./AppBadges";

export function Footer() {
  return (
    <footer className="bg-ink text-white on-dark">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8 pt-20 pb-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark size="text-6xl md:text-7xl" />
            <p className="display text-2xl md:text-3xl mt-4 text-white">{BIZ.tagline}</p>
            <p className="mt-6 text-white/80 max-w-sm">
              Shop 85, Defence Colony Flyover Market, Lajpat Nagar, New Delhi 110024. Near Jangpura metro.
            </p>
            <p className="mt-2 text-white/80">Open 12 PM to 11:30 PM · Closed Tuesday</p>
            <p className="mt-2 text-white/80">GPay · Paytm · Cash accepted at the shop</p>
          </div>
          <div>
            <h2 className="display text-xl text-yellow mb-4">Call us</h2>
            <ul className="space-y-2">
              {PHONES.map((p) => (
                <li key={p}>
                  <a href={telHref(p)} className="num text-lg font-semibold hover:text-yellow">
                    {prettyPhone(p)}
                  </a>
                </li>
              ))}
            </ul>
            <h2 className="display text-xl text-yellow mt-8 mb-4">Order one meal</h2>
            <AppBadges dark />
          </div>
          <div>
            <h2 className="display text-xl text-yellow mb-4">Explore</h2>
            <ul className="space-y-2 font-semibold">
              {[
                ["/catering/", "Build a Spread"],
                ["/build/", "Design a Thali"],
                ["/match/", "Quick Match"],
                ["/menu/", "Menu & our story"],
                ["/catering-faq/", "Catering FAQs"],
                ["/contact/", "Contact"],
                ["/terms/", "Terms"],
                ["/privacy/", "Privacy"],
              ].map(([h, l]) => (
                <li key={h}>
                  <Link href={h} className="hover:text-yellow">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-16 pt-6 border-t border-white/15 flex flex-col md:flex-row gap-3 md:items-center justify-between text-sm text-white/60">
          <p>
            <span className="font-bold text-white">FSSAI Lic. No. {BIZ.fssai_license}</span> · Prices exclude GST; GST as applicable.
          </p>
          <p>© {new Date().getFullYear()} {BIZ.legal_display_name}</p>
        </div>
      </div>
    </footer>
  );
}
