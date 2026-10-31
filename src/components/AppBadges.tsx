import { BIZ } from "@/lib/site";

/** Single-meal ordering goes to the delivery apps. */
export function AppBadges({ dark = false }: { dark?: boolean }) {
  const base = "inline-flex items-center gap-2 h-12 px-5 rounded-full font-bold transition";
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={BIZ.links.zomato}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} ${dark ? "bg-white text-ink hover:bg-yellow" : "bg-ink text-white hover:bg-black"}`}
      >
        <span className="w-2.5 h-2.5 rounded-full bg-[#E23744]" aria-hidden="true" />
        Order on Zomato
        <span aria-hidden="true">↗</span>
      </a>
      {BIZ.links.swiggy && (
        <a href={BIZ.links.swiggy} target="_blank" rel="noopener noreferrer" className={`${base} ${dark ? "bg-white text-ink hover:bg-yellow" : "bg-ink text-white hover:bg-black"}`}>
          <span className="w-2.5 h-2.5 rounded-full bg-[#FC8019]" aria-hidden="true" />
          Order on Swiggy
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  );
}
