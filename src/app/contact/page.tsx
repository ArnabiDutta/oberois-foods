import type { Metadata } from "next";
import { BIZ, PHONES, prettyPhone, telHref } from "@/lib/site";
import { MapEmbed } from "@/components/MapEmbed";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Call, WhatsApp or visit Oberoi's at the Defence Colony Flyover Market, New Delhi." };

export default function ContactPage() {
  return (
    <>
      <section className="bg-red text-white on-dark">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8 pt-16 md:pt-24 pb-16">
          <p className="font-bold text-white">Contact</p>
          <h1 className="display text-[clamp(3.5rem,11vw,9rem)] mt-2">Talk to a human.</h1>
          <p className="mt-4 text-xl text-white">12 PM to 11:30 PM, every day except Tuesday.</p>
        </div>
      </section>
      <section className="mx-auto max-w-[1400px] px-4 md:px-8 py-16 md:py-24 grid lg:grid-cols-2 gap-14">
        <div>
          <h2 className="display text-4xl">Call</h2>
          <ul className="mt-4">
            {PHONES.map((p, i) => (
              <li key={p} className="border-b-2 border-ink/10">
                <a href={telHref(p)} className="flex items-baseline justify-between py-4 group">
                  <span className="display text-5xl md:text-6xl num group-hover:text-red transition">{prettyPhone(p)}</span>
                  {i === 0 && <span className="text-sm font-bold bg-[#25D366] rounded-full px-3 py-1">WhatsApp</span>}
                </a>
              </li>
            ))}
          </ul>
          <h2 className="display text-4xl mt-14">Visit</h2>
          <p className="mt-3 text-xl font-semibold">Shop 85, Defence Colony Flyover Market, Lajpat Nagar, New Delhi 110024</p>
          <p className="text-mute mt-1">About 400 m from Jangpura metro. FSSAI Lic. No. {BIZ.fssai_license}</p>
          <a href={BIZ.links.justdial} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 font-semibold underline">See us on JustDial ↗</a>
          <div className="mt-6 rounded-[28px] overflow-hidden aspect-[4/3] bg-paper"><MapEmbed /></div>
        </div>
        <div>
          <div className="rounded-[32px] bg-paper p-6 md:p-10 lg:sticky lg:top-24">
            <h2 className="display text-4xl">Planning something big?</h2>
            <p className="text-mute mt-2">Weddings, office events, 200+ guests. Tell us a little and we&rsquo;ll get back to you on WhatsApp.</p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
