"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/site";
import { storeStatus } from "@/lib/time";
import { useHydrated, useStore } from "@/lib/store";
import { Wordmark } from "./ui";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null);
  const cart = useStore((s) => s.cart);
  const h = useHydrated();
  useEffect(() => {
    const f = () => setStatus(storeStatus(Date.now()));
    f();
    const t = setInterval(f, 60_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  const count = h ? cart.length : 0;

  return (
    <header className="sticky top-0 z-50 bg-red text-white on-dark">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8 h-[68px] flex items-center gap-4">
        <Link href="/" aria-label="Oberoi's home" className="shrink-0">
          <Wordmark size="text-[2rem] md:text-[2.3rem]" />
        </Link>
        <nav aria-label="Main" className="hidden lg:flex items-center gap-1 ml-6">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`px-4 py-2 rounded-full font-semibold transition ${path?.startsWith(n.href.slice(0, -1)) ? "bg-ink text-yellow" : "hover:bg-red-deep"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {status && (
            <span className="hidden md:inline-flex items-center gap-2 text-sm font-semibold bg-red-deep rounded-full px-3 py-1.5">
              <span className={`w-2 h-2 rounded-full ${status.open ? "bg-yellow" : "bg-white/50"}`} aria-hidden="true" />
              {status.text}
            </span>
          )}
          <Link href="/cart/" className="inline-flex items-center gap-2 bg-ink text-yellow rounded-full pl-4 pr-2 h-11 font-bold" aria-label={`Cart, ${count} items`}>
            Cart
            <span className="num grid place-items-center min-w-7 h-7 px-1 rounded-full bg-yellow text-ink text-sm" key={count}>
              <span className={count ? "pop" : ""}>{count}</span>
            </span>
          </Link>
          <button
            className="lg:hidden w-11 h-11 rounded-full grid place-items-center bg-red-deep"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative w-5 h-3.5" aria-hidden="true">
              <span className={`absolute left-0 right-0 h-[2.5px] bg-white rounded transition ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 right-0 h-[2.5px] bg-white rounded transition ${open ? "top-1.5 -rotate-45" : "top-[11px]"}`} />
            </span>
          </button>
        </div>
      </div>
      <div
        id="mobile-nav"
        hidden={!open}
        className="lg:hidden fixed inset-x-0 top-[68px] bottom-0 bg-red px-6 pt-6 pb-10 overflow-y-auto"
      >
        <nav aria-label="Mobile" className="flex flex-col">
          {[{ href: "/", label: "Home" }, ...NAV, { href: "/catering-faq/", label: "FAQs" }, { href: "/contact/", label: "Contact" }].map((n, i) => (
            <Link key={n.href} href={n.href} className="display text-5xl py-3 border-b-2 border-white/15 rise" style={{ animationDelay: `${i * 40}ms` }}>
              {n.label}
            </Link>
          ))}
        </nav>
        {status && <p className="mt-8 font-semibold">{status.text}</p>}
      </div>
    </header>
  );
}
