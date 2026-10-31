"use client";
import { usePathname } from "next/navigation";
import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { waLink } from "@/lib/whatsapp";

export function WhatsAppFloat() {
  const path = usePathname() ?? "";
  // Builders and cart have their own sticky bars; keep the float out of the way there.
  const lifted = /\/(build|catering|cart|match)\/?$/.test(path);
  return (
    <a
      href={waLink("Hi Oberoi's! I'm planning food for a party and have a question.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Oberoi's on WhatsApp"
      className={`fixed left-4 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white place-items-center shadow-[0_8px_24px_rgba(0,0,0,.25)] hover:scale-105 active:scale-95 transition ${lifted ? "hidden lg:grid bottom-28" : "grid bottom-5"}`}
    >
      <WhatsappLogo size={30} weight="fill" aria-hidden="true" />
    </a>
  );
}
