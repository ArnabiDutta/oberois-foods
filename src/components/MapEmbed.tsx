"use client";
import { useState } from "react";
import { MapPin } from "@phosphor-icons/react/dist/ssr";

const Q = encodeURIComponent("Oberoi's Foods, 85 Defence Colony Flyover Market, Lajpat Nagar, New Delhi 110024");

/** Google Maps loads only after a tap, so visitors aren't sent to Google just for opening the page. */
export function MapEmbed() {
  const [on, setOn] = useState(false);
  if (on)
    return <iframe title="Map to Oberoi's" src={`https://www.google.com/maps?q=${Q}&output=embed`} className="w-full h-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />;
  return (
    <button onClick={() => setOn(true)} className="w-full h-full grid place-items-center bg-[repeating-linear-gradient(45deg,#FFF8E7_0_18px,#ffefc2_18px_36px)]">
      <span className="text-center">
        <MapPin size={64} weight="fill" className="mx-auto text-red-deep" aria-hidden="true" />
        <span className="block display text-3xl mt-3">Show the map</span>
        <span className="block text-sm text-mute mt-1">Loads Google Maps</span>
      </span>
    </button>
  );
}
