"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { inr } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { waLink } from "@/lib/whatsapp";

type Last = { ref: string; msg: string; msgs?: string[]; total: number; at: number };

export function OrderSent() {
  const ref = useSearchParams().get("ref") ?? "";
  const [last, setLast] = useState<Last | null>(null);
  const clearCart = useStore((s) => s.clearCart);
  const [cleared, setCleared] = useState(false);
  useEffect(() => {
    try {
      const l = JSON.parse(sessionStorage.getItem("oberois-last-order") ?? "null") as Last | null;
      if (l && l.ref === ref) setLast(l);
    } catch {}
  }, [ref]);

  return (
    <div className="bg-yellow min-h-[70vh]">
      <div className="mx-auto max-w-[900px] px-4 md:px-8 py-20 md:py-28">
        <p className="font-bold">Order {ref}</p>
        <h1 className="display text-6xl md:text-8xl mt-2">Sent to the kitchen&rsquo;s WhatsApp.</h1>
        <p className="mt-6 text-xl max-w-xl">
          Press <b>send</b> in WhatsApp if you haven&rsquo;t yet. We&rsquo;ll reply to confirm your order and then share UPI details.{" "}
          <b>Nothing is charged until we confirm.</b>
        </p>
        {last && <p className="mt-4 text-lg num">Order total {inr(last.total)} + GST as applicable.</p>}
        <div className="mt-10 flex flex-wrap gap-3">
          {last && (last.msgs?.length ? last.msgs : [last.msg]).map((m, i, arr) => (
            <a key={i} href={waLink(m)} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-ink">
              {arr.length > 1 ? `Send part ${i + 1} of ${arr.length}` : "WhatsApp didn’t open? Tap here"}
            </a>
          ))}
          <a href="tel:+919811337624" className="btn btn-ink">Or call 98113 37624</a>
        </div>
        {last && (last.msgs?.length ?? 1) > 1 && (
          <p className="mt-3 text-sm font-semibold">Your order is long, so it is split into {last.msgs!.length} WhatsApp messages. Send each part to 98113 37624.</p>
        )}
        <div className="mt-16 rounded-[32px] bg-white p-6 md:p-8">
          <p className="font-bold">Once you&rsquo;ve sent it</p>
          <p className="text-mute mt-1">Clear the cart so your next order starts fresh. (Your details stay saved on this phone.)</p>
          <button className="btn btn-red mt-4" disabled={cleared} onClick={() => { clearCart(); setCleared(true); }}>
            {cleared ? "Cart cleared ✓" : "Clear cart"}
          </button>
        </div>
        <p className="mt-12 display text-3xl">Talk to us once, and we&rsquo;ll be your go-to for every occasion.</p>
        <Link href="/" className="inline-block mt-6 font-bold underline">Back to home</Link>
      </div>
    </div>
  );
}
