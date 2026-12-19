import type { Metadata } from "next";
import Link from "next/link";
import config from "@data/pricing.config.json";
import { BrandPage } from "@/components/BrandPage";
import { BIZ } from "@/lib/site";

export const metadata: Metadata = { title: "Catering & corporate FAQs", description: "How bulk orders work at Oberoi's: minimums, notice, quantities, pricing, GST bills, delivery and changes." };

const T = config.bulk_tiers;
const M = config.ordering_modes;

const groups: { id: string; label: string; qa: [string, React.ReactNode][] }[] = [
  {
    id: "ordering", label: "Ordering", qa: [
      ["What are the ways to order?", <>Three. <Link href="/catering/">Build a Spread</Link> for buffet-style food sized by guest count. <Link href="/build/">Design a Thali</Link> to make one plate and multiply it. <Link href="/match/">Quick Match</Link> if you just want a suggestion from your occasion and budget. For a single meal, order on Zomato.</>],
      ["How much notice do you need?", <>At least 24 hours for every bulk order. Slots inside 24 hours are blocked on the site. For a very large event (300+ guests) please give us 3 days.</>],
      ["Is there a minimum order?", <>Spreads start at {M.custom_spread.min_guests} guests. Thalis start at {M.custom_thali.min_plates} plates, including our Classic Veg and Classic Non-Veg Thalis.</>],
      ["How do I confirm?", <>Checkout opens WhatsApp with your order already typed. Send it to us at 98113 37624. We reply to confirm the menu, time and address. You can also call.</>],
      ["Can I order individual meal boxes?", <>Yes. Our Meal Boxes are sealed single-person boxes for offices, shoots and events, from ₹199. Choose Classic, Deluxe or Budget boxes on the <Link href="/menu/#cat-meal-boxes">menu</Link>. Minimum 10 boxes and 24 hours&rsquo; notice.</>],
      ["Do you take orders on Tuesday?", <>We take orders any day on the site, but the kitchen is closed on Tuesdays, so Tuesday isn&rsquo;t available for delivery.</>],
    ],
  },
  {
    id: "quantities", label: "Quantities", qa: [
      ["How do you decide quantities?", <>From your veg and non-veg guest counts. Veg dishes are sized for everyone, non-veg dishes for your non-veg guests. As a guide we plan about 3 starter pieces, 2 to 3 breads and one main-course serving per guest. Every number can be changed.</>],
      ["What's in a portion?", <>Qtr, Half and Full plates on tandoori chicken and curries. Tikkas come in packs of 5 or 8 pieces. Chaaps come 4 to a plate. Mutton dishes are 2 pieces in a Half and 4 in a Full.</>],
      ["Can you make it less spicy?", <>Yes. Add it in the kitchen notes at checkout and we&rsquo;ll confirm on WhatsApp.</>],
    ],
  },
  {
    id: "pricing", label: "Pricing & GST", qa: [
      ["How do bulk savings work?", <>Flat rupees off, not percentages. Thalis: ₹{T.thali[1].flat_off_per_unit} off a plate from {T.thali[1].min_units} plates, ₹{T.thali[2].flat_off_per_unit} from {T.thali[2].min_units}, ₹{T.thali[3].flat_off_per_unit} from {T.thali[3].min_units}. Spreads: ₹{T.spread[1].flat_off_per_unit} off a guest from {T.spread[1].min_units} guests, ₹{T.spread[2].flat_off_per_unit} from {T.spread[2].min_units}, ₹{T.spread[3].flat_off_per_unit} from {T.spread[3].min_units}. On a few very low-priced plates the saving is smaller, and the site shows you exactly what you get.</>],
      ["Are there extra charges?", <>No platform fee and no packaging charge. Delivery is free within 7 km.</>],
      ["Are prices inclusive of GST?", <>No. Prices on the site exclude GST, which is added as applicable on the final bill.</>],
      ["Can I get a GST invoice for my company?", <>Yes. Add your company name and GSTIN at checkout and we&rsquo;ll issue a GST bill.</>],
      ["How do I pay?", <>After we confirm your order on WhatsApp, we share UPI details (GPay, Paytm and all UPI apps). For orders above ₹10,000 we ask for 50% in advance to lock your date, and the rest on delivery. Nothing is charged before we confirm.</>],
    ],
  },
  {
    id: "delivery", label: "Delivery", qa: [
      ["Where do you deliver?", <>Free within 7 km of the shop (Lajpat Nagar, Defence Colony, Jangpura, South Ex, Nizamuddin, Greater Kailash, Kalkaji and around). Further away, we send it by Porter or Uber at actual cost and tell you the fee on WhatsApp before you pay.</>],
      ["Can I pick it up?", <>Yes. Choose your time and add &ldquo;pickup&rdquo; in the notes. We&rsquo;re at Shop 85, Defence Colony Flyover Market, near Jangpura metro.</>],
      ["How is the food packed?", <>In sealed, food-grade containers, with each dish labelled.</>],
    ],
  },
  {
    id: "changes", label: "Changes & cancellation", qa: [
      ["Can I change my order?", <>Yes, free of charge up to 24 hours before delivery. Guest counts can go up later if the kitchen can manage it; just WhatsApp us.</>],
      ["What if I cancel?", <>More than 24 hours before delivery: full refund of any advance. Within 24 hours, cooking has usually started, so the advance is non-refundable. Classic Thali orders follow the same rule.</>],
    ],
  },
  {
    id: "safety", label: "Food & safety", qa: [
      ["Are you licensed?", <>Yes. FSSAI Licence No. {BIZ.fssai_license}.</>],
      ["Do you list allergens?", <>Many dishes contain dairy (cream, butter, paneer), nuts (in some gravies) and gluten (breads). Tell us about any allergy in the notes and we&rsquo;ll advise.</>],
    ],
  },
];

export default function FaqPage() {
  return (
    <BrandPage kicker="Catering & corporate" title="Questions, answered." tone="yellow" toc={groups.map((g) => ({ id: g.id, label: g.label }))}>
      {groups.map((g) => (
        <section key={g.id}>
          <h2 id={g.id}>{g.label}</h2>
          {g.qa.map(([q, a], i) => (
            <details key={q} id={`${g.id}-${i + 1}`} className="scroll-mt-24">
              <summary>{q}</summary>
              <div className="mt-3 text-[17px] text-ink/85">{a}</div>
            </details>
          ))}
        </section>
      ))}
    </BrandPage>
  );
}
