import Link from "next/link";
import { SITE } from "@/lib/site";

/** Эмблема: две буквы «C» (City и Center) вращаются навстречу и сходятся вокруг домов. Тот же рисунок лежит в public/brand и public/icon.svg */
export function Emblem({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`shrink-0 ${className}`} aria-hidden>
      <rect width="120" height="120" rx="28" fill="#1C41B0" />
      <path d="M88.3 88.3A40 40 0 1 1 88.3 31.7" fill="none" stroke="#fff" strokeWidth="9" className="emblem-c" />
      <path d="M78.4 78.4A26 26 0 1 1 78.4 41.6" fill="none" stroke="#FFC93C" strokeWidth="7" className="emblem-c emblem-c2" />
      <g fill="#fff"><path d="M47 72V58h7v14z" className="emblem-t" /><path d="M56 72V46l8 5v21z" className="emblem-t" /><path d="M66 72V56h7v16z" className="emblem-t" /></g>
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
