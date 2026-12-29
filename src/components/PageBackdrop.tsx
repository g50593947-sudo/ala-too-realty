"use client";

import { usePathname } from "next/navigation";
import { Tunduk } from "./Tunduk";

/** Светлый силуэт Ала-Тоо за заголовками внутренних страниц */
export function PageBackdrop() {
  if (usePathname() === "/") return null;
  return (
    <div aria-hidden className="aurora pointer-events-none !absolute inset-x-0 top-0 !-z-10 h-[420px] overflow-hidden bg-gradient-to-b from-mist-200 to-mist-50">
      <Tunduk className="absolute -right-24 -top-28 h-[420px] w-[420px] text-brand-500/15 max-md:-right-44" />
      <svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[330px] w-full animate-ridge">
        <path d="M-40 300V210l150-70 90 40 160-110 110 70 120-90 150 110 110-60 170-100 130 90 100-50 180 120 100-50 130 60v130z" className="fill-mist-300/45" />
        <path d="m360 70-60 41 34-6 22 16 24-20 38 14zM590 50l-56 42 30-4 28 18 20-20 34 10zM1020 0l-80 47 40-4 34 24 26-24 46 12z" className="fill-mist-50/80" />
        <path d="M-40 300v-40l200-50 180 40 240-70 200 60 230-60 220 60 190-40 220 50v50z" className="fill-mist-50" />
      </svg>
    </div>
  );
}
