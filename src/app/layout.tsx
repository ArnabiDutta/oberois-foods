import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Onest } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { BIZ } from "@/lib/site";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", axes: ["opsz", "wdth"], display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Oberoi's Foods · Tandoor & curries for every party", template: "%s · Oberoi's Foods" },
  description:
    "Order bulk tandoor, curries and custom thalis from Oberoi's, Defence Colony Flyover Market, New Delhi. Plan food for 10 to 500 guests in minutes. Free delivery within 7 km.",
};

export const viewport: Viewport = { themeColor: "#E83036", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Oberoi's Foods",
  alternateName: "Oberoi's",
  slogan: BIZ.tagline,
  servesCuisine: ["North Indian", "Mughlai", "Tandoor"],
  priceRange: "₹₹",
  telephone: BIZ.phones.map((p) => "+91" + p),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Shop 85, Defence Colony Flyover Market, Lajpat Nagar",
    addressLocality: "New Delhi",
    postalCode: "110024",
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: BIZ.geo.lat, longitude: BIZ.geo.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "12:00", closes: "23:30" },
  ],
  paymentAccepted: "Cash, UPI (GPay, Paytm)",
  hasMenu: "menu/",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${bricolage.variable} ${onest.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] btn btn-yellow">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFloat />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
