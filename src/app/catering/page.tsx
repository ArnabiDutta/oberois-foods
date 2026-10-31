import type { Metadata } from "next";
import { SpreadBuilder } from "./SpreadBuilder";

export const metadata: Metadata = {
  title: "Build your spread",
  description: "Tell us how many veg and non-veg guests are coming. We'll size every dish so nothing is wasted, and show the price live.",
};

export default function Page() {
  return <SpreadBuilder />;
}
