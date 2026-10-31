"use client";
import { useRouter } from "next/navigation";
import { DISH_BY_ID } from "@/lib/menu";
import { defaultPortion, suggest } from "@/lib/serving";
import { useStore } from "@/lib/store";
import { emptyThali, MAX_MAINS } from "@/lib/thali";

/** "+ Spread" / "+ Thali" on a dish: drops it into a builder draft and opens that builder. */
export function BestsellerActions({ dishId }: { dishId: string }) {
  const s = useStore();
  const router = useRouter();
  const d = DISH_BY_ID[dishId];
  const toSpread = () => {
    const sp = s.spread;
    if (!sp.lines.some((l) => l.dishId === dishId)) {
      const lines = suggest([...sp.lines, { dishId, portion: defaultPortion(d), qty: 1, edited: false }], DISH_BY_ID, sp.vegGuests, sp.nonvegGuests);
      s.setSpread({ lines });
    }
    router.push("/catering/");
  };
  const canThali = ["mains", "starters", "breads", "rice", "desserts"].includes(d.group) && !["rumali-rolls", "platters"].includes(d.categoryId);
  const toThali = () => {
    const t = structuredClone(s.thali ?? emptyThali());
    if (d.group === "mains" && !t.mains.includes(dishId) && t.mains.length < MAX_MAINS) t.mains.push(dishId);
    if (d.group === "starters") t.starter = dishId;
    if (d.group === "breads") t.bread = { id: dishId, qty: 2 };
    if (d.group === "rice") t.rice = dishId;
    if (d.group === "desserts") t.dessert = { id: dishId, qty: 1 };
    s.set({ thali: t });
    router.push("/build/");
  };
  return (
    <div className="mt-3 flex gap-2">
      <button onClick={toSpread} className="chip !min-h-10 text-sm">+ Spread</button>
      {canThali && <button onClick={toThali} className="chip !min-h-10 text-sm">+ Thali</button>}
    </div>
  );
}
