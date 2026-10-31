import type { Metadata } from "next";
import { BrandPage } from "@/components/BrandPage";

export const metadata: Metadata = { title: "Privacy", description: "What Oberoi's collects when you order, and how it is used." };

export default function Privacy() {
  return (
    <BrandPage kicker="Privacy" title="Your data, plainly." tone="ink" updated="31 October 2026"
      toc={[{ id: "short", label: "In short" }, { id: "what", label: "What we collect" }, { id: "third", label: "Other services" }, { id: "keep", label: "How long" }, { id: "rights", label: "Your rights" }, { id: "contact", label: "Contact" }]}>
      <h2 id="short">In short</h2>
      <p>This website has no accounts and no database. Your order is put together on your own phone or computer and sent to us as a WhatsApp message that you choose to send. We use your details only to cook, deliver and bill your order. We never sell them.</p>

      <h2 id="what">What we collect</h2>
      <ul>
        <li><b>On your device only:</b> your cart, the dishes and quantities you picked, and the checkout details you type are saved in your browser&rsquo;s local storage so you don&rsquo;t lose them. They stay on your device until you clear them.</li>
        <li><b>When you send an order or enquiry on WhatsApp:</b> your name, mobile number, delivery address, date and time, order details, and, if you add them, your company name, GSTIN and notes. We receive these in WhatsApp.</li>
        <li><b>When you phone us:</b> your number, as with any call.</li>
      </ul>
      <p>We use this to confirm, cook and deliver your order, to issue a GST bill if you ask for one, and to contact you about that order.</p>

      <h2 id="third">Other services this site uses</h2>
      <ul>
        <li><b>WhatsApp (Meta):</b> orders and enquiries are sent through WhatsApp, under WhatsApp&rsquo;s own privacy policy.</li>
        <li><b>OpenStreetMap (Nominatim):</b> only if you press &ldquo;Check delivery distance&rdquo;, the address and pincode you typed are sent to OpenStreetMap to find it on the map. &ldquo;Use my location&rdquo; asks your browser for your location; it is used on your device to work out the distance and is not sent to us.</li>
        <li><b>Google Maps:</b> only if you tap &ldquo;Show the map&rdquo;, the map is loaded from Google.</li>
        <li><b>Hosting:</b> the site is hosted on GitHub Pages, which may log basic technical data such as IP addresses for security.</li>
        <li><b>Fonts</b> are served from this site itself. There are no ads and no tracking pixels.</li>
      </ul>

      <h2 id="keep">How long we keep it</h2>
      <p>Order messages stay in our WhatsApp for as long as we need them for the order, billing and tax records (GST law requires records to be kept for several years). You can ask us to delete anything we don&rsquo;t legally need to keep.</p>

      <h2 id="rights">Your rights</h2>
      <p>Under India&rsquo;s Digital Personal Data Protection Act, 2023, you can ask what we hold about you, ask us to correct or delete it, and withdraw consent for future contact. Just message or call us.</p>

      <h2 id="contact">Contact</h2>
      <p>Grievance contact: Oberoi&rsquo;s Foods, Shop 85, Defence Colony Flyover Market, Lajpat Nagar, New Delhi 110024. Phone / WhatsApp: 98113 37624.</p>
    </BrandPage>
  );
}
