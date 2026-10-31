import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderSent } from "./OrderSent";

export const metadata: Metadata = { title: "Order sent", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <OrderSent />
    </Suspense>
  );
}
