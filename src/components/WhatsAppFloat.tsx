"use client";

import { usePathname } from "next/navigation";
import { SITE, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

export function WhatsAppFloat() {
  // На странице объекта на телефоне внизу закреплена своя панель «Написать / Позвонить»
  const hasOwnBar = usePathname().startsWith("/obekty/");
  return (
    <a
      href={whatsappLink(`Здравствуйте! Пишу с сайта «${SITE.name}».`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Написать в WhatsApp"
      className={`group fixed bottom-5 right-5 z-40 flex ${hasOwnBar ? "max-lg:hidden" : ""} items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-soft transition hover:scale-105 md:bottom-7 md:right-7`}
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/40 [animation-duration:2.5s]" />
      <WhatsAppIcon className="h-7 w-7 transition duration-500 group-hover:rotate-[14deg] group-hover:scale-110" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-[160px] group-hover:pr-1 md:inline">
        Написать нам
      </span>
    </a>
  );
}
