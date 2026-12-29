import Link from "next/link";
import { SITE } from "@/lib/site";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} — на главную`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
        <rect width="40" height="40" rx="10" className={light ? "fill-white/10" : "fill-graphite-900"} />
        <path d="M7 29 16 14l5 8 4-5 8 12Z" className="fill-gold-500" />
        <path d="m16 14 2.6 4.2-2.6 1.6-2.4-1.5Z" className="fill-milk-50" />
      </svg>
      <span className="leading-none">
        <span className="block font-serif text-[22px] font-semibold tracking-tight">{SITE.shortName}</span>
        <span className={`mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] ${light ? "text-white/70" : "text-graphite-500"}`}>Недвижимость</span>
      </span>
    </Link>
  );
}
