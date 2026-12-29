import Link from "next/link";
import { SITE } from "@/lib/site";

const RAYS = Array.from({ length: 17 }, (_, i) => 150 + i * 15);

/** Эмблема: буква «C» с городом внутри и лучами солнца с флага Кыргызстана. Тот же рисунок лежит в public/brand */
export function Emblem({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`emblem shrink-0 ${className}`} aria-hidden>
      <defs>
        <linearGradient id="cc-emblem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3F7BFF" /><stop offset="1" stopColor="#1B3FC4" /></linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#cc-emblem)" />
      <g fill="#FFC93C">{RAYS.map((a, i) => <path key={a} d="M32 3.5l2 5.2h-4z" transform={`rotate(${a} 32 32)`} className="emblem-r" style={{ animationDelay: `${0.5 + i * 0.04}s` }} />)}</g>
      <path d="M45.1 45.1A18.5 18.5 0 1 1 45.1 18.9" fill="none" stroke="#fff" strokeWidth="6" pathLength={1} className="emblem-c" />
      <g fill="#fff"><path d="M24 41.5V32.5h4.3v9z" className="emblem-t" /><path d="M30 43V24l5-3v22z" className="emblem-t" /><path d="M36.7 41.5V30H41v11.5z" className="emblem-t" /></g>
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} — на главную`}>
      <Emblem />
      <span className="leading-none">
        <span className="block text-[20px] font-extrabold tracking-[-0.03em]">{SITE.shortName}</span>
        <span className={`mt-1 block text-[10px] font-bold uppercase tracking-[0.2em] ${light ? "text-white/75" : "text-graphite-500"}`}>Недвижимость</span>
      </span>
    </Link>
  );
}
