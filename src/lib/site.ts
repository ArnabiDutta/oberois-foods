import business from "@data/business.json";

export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Prefix for files in /public (next/link already handles page links). */
export const asset = (p: string) => `${BASE}${p.startsWith("/") ? p : "/" + p}`;

export const BIZ = business;
export const PHONES = business.phones;
export const telHref = (n: string) => `tel:+91${n}`;
export const prettyPhone = (n: string) => `${n.slice(0, 5)} ${n.slice(5)}`;

export const NAV = [
  { href: "/catering/", label: "Build a Spread" },
  { href: "/build/", label: "Design a Thali" },
  { href: "/match/", label: "Quick Match" },
  { href: "/menu/", label: "Menu" },
];
