import type { Metadata } from "next";
import { QuickMatch } from "./QuickMatch";

export const metadata: Metadata = { title: "Quick Match", description: "Pick the occasion, guests and a budget per plate. We suggest a menu you can change freely." };

export default function Page() {
  return <QuickMatch />;
}
