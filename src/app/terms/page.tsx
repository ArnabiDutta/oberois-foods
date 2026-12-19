import type { Metadata } from "next";
import config from "@data/pricing.config.json";
import { BrandPage } from "@/components/BrandPage";
import { BIZ } from "@/lib/site";

export const metadata: Metadata = { title: "Terms", description: "Terms for ordering bulk food and thalis from Oberoi's Foods." };

const M = config.ordering_modes;

export default function Terms() {
  return (
    <BrandPage kicker="Terms" title="The fine print, not so fine." updated="31 October 2026"
      toc={[{ id: "who", label: "Who we are" }, { id: "orders", label: "Orders" }, { id: "prices", label: "Prices" }, { id: "payment", label: "Payment" }, { id: "changes", label: "Changes" }, { id: "delivery", label: "Delivery" }, { id: "food", label: "Food" }, { id: "law", label: "Law" }]}>
      <h2 id="who">Who we are</h2>
      <p>This website belongs to Oberoi&rsquo;s Foods (&ldquo;Oberoi&rsquo;s&rdquo;, &ldquo;we&rdquo;), Shop 85, Defence Colony Flyover Market, Lajpat Nagar, New Delhi 110024. FSSAI Licence No. {BIZ.fssai_license}.</p>

      <h2 id="orders">Orders</h2>
      <ul>
        <li>The website prepares an order request. An order is only accepted when we confirm it to you on WhatsApp or by phone.</li>
        <li>Every order needs at least 24 hours&rsquo; notice. We don&rsquo;t deliver on Tuesdays.</li>
        <li>Minimums: spreads {M.custom_spread.min_guests} guests; thalis {M.custom_thali.min_plates} plates (including Classic Thalis); meal boxes 10 boxes.</li>
        <li>Suggested quantities are estimates based on typical appetites. You choose the final quantities.</li>
      </ul>

      <h2 id="prices">Prices</h2>
      <ul>
        <li>Prices on this website are online prices and may differ from prices at the shop or on delivery apps.</li>
        <li>Prices exclude GST, which is charged as applicable.</li>
        <li>Bulk savings are flat amounts per plate or per guest, as shown on the site at the time you place the request.</li>
        <li>If a price shown is clearly wrong, we&rsquo;ll tell you before confirming and you can cancel at no cost.</li>
      </ul>

      <h2 id="payment">Payment</h2>
      <ul>
        <li>No payment is taken on this website, and nothing is charged before we confirm.</li>
        <li>After confirmation we share UPI details. For orders above ₹10,000 we ask for a 50% advance to reserve the date; the balance is due on delivery.</li>
      </ul>

      <h2 id="changes">Changes and cancellations</h2>
      <ul>
        <li>Changes are free up to 24 hours before the delivery time.</li>
        <li>Cancel more than 24 hours before delivery: any advance is refunded in full within 7 working days.</li>
        <li>Cancel within 24 hours of delivery: cooking will usually have started, so the advance is not refundable.</li>
        <li>If we ever have to cancel, we refund everything you paid.</li>
      </ul>

      <h2 id="delivery">Delivery</h2>
      <ul>
        <li>Free within 7 km of the shop (straight-line distance). Beyond that, delivery is by a third-party service such as Porter or Uber at actual cost, which we tell you before you pay.</li>
        <li>We aim to deliver within the slot you choose. Traffic and weather can cause delays; we&rsquo;ll keep you updated on WhatsApp.</li>
        <li>Please check the order on arrival and tell us about any problem within 2 hours.</li>
      </ul>

      <h2 id="food">Food</h2>
      <ul>
        <li>Food is cooked fresh for your order. Eat it within 2 hours of delivery, or refrigerate it.</li>
        <li>Dishes may contain dairy, nuts, gluten and other allergens. Tell us about allergies before we confirm.</li>
        <li>Photos are for illustration; presentation may vary.</li>
      </ul>

      <h2 id="law">Law</h2>
      <p>These terms follow the laws of India. Disputes are subject to the courts of New Delhi.</p>
    </BrandPage>
  );
}
