import type { Metadata } from "next";
import { ThaliDesigner } from "./ThaliDesigner";

export const metadata: Metadata = {
  title: "Design your thali",
  description: "Build one perfect plate from Oberoi's tandoor and curries, then multiply it for your whole group. Flat bulk savings from 25 plates.",
};

export default function Page() {
  return <ThaliDesigner />;
}
