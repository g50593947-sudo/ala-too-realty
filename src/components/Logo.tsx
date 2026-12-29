import Link from "next/link";
import { SITE } from "@/lib/site";

/** Буквы логотипа в том порядке, в каком они пишутся: [линия, начало, длительность] */
const STROKES: [string, number, number][] = [
  ["M36 34C32 22 8 22 8 48C8 74 32 74 42 58L48 46V62Q48 70 55 70Q61 70 65 58L70 26V62Q70 70 77 70Q84 70 88 58L90 46V58Q90 70 100 70Q110 70 110 58V46V86", 0.1, 0.9],
  ["M60 44H82", 0.9, 0.2],
  ["M164 34C160 22 136 22 136 48C136 74 160 74 168 60C176 60 186 56 186 51C186 44 174 44 174 57C174 72 192 73 199 60L203 46V70", 1.1, 0.6],
  ["M203 54C207 44 222 43 222 56V62Q222 70 229 70Q235 70 238 58L243 26V62Q243 70 250 70Q257 70 260 60C268 60 278 56 278 51C278 44 266 44 266 57C266 72 284 73 291 60L295 46V70", 1.6, 0.7],
  ["M295 54C298 46 305 44 311 47", 2.2, 0.2],
  ["M233 44H255", 2.3, 0.2],
];

/** Название от руки: хвост буквы y превращается в горы. Файлы для печати и соцсетей лежат в public/brand, короткий знак в public/icon.svg */
export function Wordmark({ light = false, className = "h-[50px]" }: { light?: boolean; className?: string }) {
  return (
    <svg viewBox="17 11 300 89" className={`block w-auto shrink-0 ${light ? "text-white" : "text-[#1C41B0]"} ${className}`} fill="none" stroke="currentColor" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <g transform="translate(16 -4) skewX(-10) translate(8 0) scale(.94)">
        {STROKES.map(([d, delay, time]) => <path key={d} d={d} pathLength={1} className="logo-ink" style={{ animationDelay: `${delay}s`, animationDuration: `${time}s` }} />)}
        <path d="M110 86C110 104 88 106 86 95C85 87 100 90 124 96L150 82L163 91L192 77L214 94L232 86L250 96H300" pathLength={1} className="logo-ridge" />
        <circle cx="49" cy="31" r="5.5" stroke="none" fill={light ? "#FFC93C" : "#2F7BFF"} className="logo-dot" />
      </g>
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group block shrink-0" aria-label={`${SITE.name} — на главную`}>
      <Wordmark light={light} />
    </Link>
  );
}
