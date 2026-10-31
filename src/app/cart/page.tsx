import type { Metadata } from "next";
import { CartView } from "./CartView";

export const metadata: Metadata = { title: "Your order", description: "Check your bulk order and confirm it on WhatsApp. Nothing is charged until we confirm." };

export default function Page() {
  return <CartView />;
}
