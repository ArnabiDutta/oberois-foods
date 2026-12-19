"use client";
import { useState } from "react";
import { waLink } from "@/lib/whatsapp";

export function ContactForm() {
  const [f, setF] = useState({ name: "", phone: "", date: "", guests: "", msg: "" });
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const ok = f.name.trim() && /^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10));
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!ok) return;
    const text = `Hi Oberoi's! Event enquiry.\nName: ${f.name}\nPhone: ${f.phone}\nDate: ${f.date || "not fixed"}\nGuests: ${f.guests || "?"}\n${f.msg}`;
    window.open(waLink(text), "_blank", "noopener");
    setSent(true);
  };
  const field = "field mt-1.5";
  return (
    <form onSubmit={send} className="mt-6 grid gap-4" noValidate>
      <label className="block"><span className="font-semibold text-sm">Name</span><input className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
      <label className="block"><span className="font-semibold text-sm">Mobile</span><input className={field} inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" /></label>
      <div className="grid grid-cols-2 gap-4">
        <label className="block"><span className="font-semibold text-sm">Event date</span><input className={field} type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label className="block"><span className="font-semibold text-sm">Guests</span><input className={field} inputMode="numeric" value={f.guests} onChange={(e) => setF({ ...f, guests: e.target.value.replace(/\D/g, "") })} /></label>
      </div>
      <label className="block"><span className="font-semibold text-sm">Anything else</span><textarea rows={3} className={field} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} /></label>
      {touched && !ok && <p className="text-red-deep font-semibold">Please add your name and a 10-digit mobile number.</p>}
      <button className="btn btn-red text-lg">Send on WhatsApp</button>
      {sent && <p className="rounded-2xl bg-yellow-soft p-4 text-sm font-semibold">WhatsApp opened with your enquiry. Press send there and we&rsquo;ll reply to confirm. If it didn&rsquo;t open, <button type="button" className="underline" onClick={(e) => { e.preventDefault(); send(e as unknown as React.FormEvent); }}>tap here to try again</button>.</p>}
    </form>
  );
}
