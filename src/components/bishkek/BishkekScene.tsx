"use client";

import type { CSSProperties, ReactNode } from "react";
import "./bishkek.css";
import type { Weather } from "@/lib/weather";
import { WeatherLayer } from "../weather/WeatherLayer";
import { SkyFrame } from "./SkyFrame";

/*
 * Рисованный Бишкек: Ала-Тоо, площадь с флагом, Исторический музей, монумент Победы,
 * колесо обозрения, жилые дома и новостройки. Всё — SVG и CSS, без картинок и библиотек.
 * Координаты сцены: 1600 × 660, земля на высоте 560.
 */
const W = 1600;
const H = 660;
const GROUND = 560;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Псевдослучайные числа с постоянным зерном: город всегда один и тот же */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Элемент внутри сцены; координаты в единицах сцены */
function At({ x, y, w, h, className = "", style, children }: { x: number; y: number; w: number; h: number; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div className={`absolute ${className}`} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%`, ...style }}>
      {children}
    </div>
  );
}

/* ---------- Горы ---------- */

type Pt = [number, number];
const poly = (pts: Pt[]) => pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function Peak({ x, top, l, r, base, snow, tone, seed }: { x: number; top: number; l: number; r: number; base: number; snow: number; tone: "a" | "b"; seed: number }) {
  const rnd = rng(seed);
  const A: Pt = [x, top];
  const L: Pt = [x - l, base];
  const R: Pt = [x + r, base];
  const M: Pt = [x + (r - l) * 0.12 + 18, base];
  const ridge = [0.25, 0.5, 0.75].map((t, i): Pt => {
    const p = mix(A, M, t);
    return [p[0] + (i % 2 ? -1 : 1) * (6 + rnd() * 14), p[1]];
  });
  // Рваный нижний край снега: идём от одного склона к другому
  const edge = (from: Pt, to: Pt, n: number) => Array.from({ length: n + 1 }, (_, i): Pt => {
    const p = mix(from, to, i / n);
    return [p[0], p[1] + (i % 2 ? 1 : -1) * (6 + rnd() * 20)];
  });
  const sl = mix(A, L, snow);
  const sr = mix(A, R, snow * 0.92);
  const sm = mix(A, ridge[0], Math.min(1, snow * 3.4));
  return (
    <g>
      <polygon points={poly([A, L, M, ...[...ridge].reverse()])} className={`bk-m${tone}-lit`} />
      <polygon points={poly([A, ...ridge, M, R])} className={`bk-m${tone}-shade`} />
      {/* Отрог на освещённом склоне */}
      <polygon points={poly([mix(A, L, 0.34), mix(L, M, 0.42), mix(L, M, 0.66), ridge[1]])} className={`bk-m${tone}-shade`} opacity={0.35} />
      {snow > 0 && (
        <>
          <polygon points={poly([A, sl, ...edge(sl, sm, 4).slice(1, -1), sm])} className="bk-snow" />
          <polygon points={poly([A, sm, ...edge(sm, sr, 4).slice(1, -1), sr])} className="bk-snow-shade" />
        </>
      )}
    </g>
  );
}

const BACK: [number, number, number, number, number][] = [
  // x, вершина, ширина влево, вправо, снег
  [40, 250, 210, 200, 0.34], [250, 205, 210, 230, 0.4], [470, 235, 190, 210, 0.36], [1560, 170, 260, 220, 0.42],
  [680, 165, 240, 250, 0.44], [1330, 140, 250, 260, 0.46], [900, 95, 270, 250, 0.5], [1120, 125, 240, 260, 0.47],
];
const FRONT: [number, number, number, number][] = [
  [120, 390, 260, 280], [420, 360, 250, 260], [760, 375, 260, 250], [1040, 345, 270, 260], [1330, 365, 240, 260], [1580, 340, 240, 200],
];

/* ---------- Дома ---------- */

type House = { x: number; w: number; h: number; tone: 1 | 2 | 3 | 4; cols: number; rows: number; kind?: "panel" | "tower" | "glass" | "step"; base?: number };

const FAR: House[] = [
  { x: -10, w: 90, h: 74, tone: 4, cols: 8, rows: 5 }, { x: 96, w: 60, h: 98, tone: 4, cols: 5, rows: 7 }, { x: 176, w: 110, h: 66, tone: 4, cols: 10, rows: 5 },
  { x: 312, w: 56, h: 116, tone: 4, cols: 4, rows: 8 }, { x: 390, w: 96, h: 78, tone: 4, cols: 8, rows: 5 }, { x: 510, w: 64, h: 104, tone: 4, cols: 5, rows: 7 },
  { x: 596, w: 118, h: 70, tone: 4, cols: 10, rows: 5 }, { x: 700, w: 52, h: 112, tone: 4, cols: 4, rows: 8 }, { x: 1052, w: 70, h: 96, tone: 4, cols: 6, rows: 7 },
  { x: 1262, w: 58, h: 172, tone: 4, cols: 4, rows: 12 }, { x: 1350, w: 60, h: 142, tone: 4, cols: 5, rows: 10 }, { x: 1470, w: 64, h: 196, tone: 4, cols: 5, rows: 14 }, { x: 1548, w: 70, h: 150, tone: 4, cols: 5, rows: 10 },
];

const NEAR: House[] = [
  { x: -20, w: 128, h: 92, tone: 1, cols: 10, rows: 6, kind: "panel" }, { x: 124, w: 66, h: 134, tone: 2, cols: 5, rows: 9, kind: "tower" },
  { x: 214, w: 150, h: 84, tone: 1, cols: 12, rows: 5, kind: "panel" }, { x: 392, w: 74, h: 122, tone: 3, cols: 6, rows: 8, kind: "glass" },
  { x: 486, w: 132, h: 90, tone: 2, cols: 11, rows: 6, kind: "panel" }, { x: 640, w: 84, h: 108, tone: 1, cols: 7, rows: 7, kind: "step" },
  { x: 1290, w: 78, h: 168, tone: 1, cols: 6, rows: 11, kind: "tower" }, { x: 1384, w: 84, h: 222, tone: 3, cols: 7, rows: 15, kind: "glass" }, { x: 1486, w: 92, h: 158, tone: 2, cols: 7, rows: 10, kind: "step" },
];

/** Окна всех домов собраны в несколько общих контуров — так страница легче */
function buildWindows(houses: House[], seed: number, litShare: number) {
  const rnd = rng(seed);
  const out = { dark: "", lit: "", t0: "", t1: "", t2: "" };
  for (const b of houses) {
    const base = b.base ?? GROUND;
    const top = base - b.h + (b.kind === "step" ? 20 : 10);
    const cw = (b.w - 8) / b.cols;
    const rh = (base - top - 10) / b.rows;
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const w = r1(cw * 0.56);
        const h = r1(rh * 0.58);
        const d = `M${r1(b.x + 4 + c * cw + cw * 0.22)} ${r1(top + r * rh)}h${w}v${h}h-${w}z`;
        out.dark += d;
        const k = rnd();
        if (k < litShare) {
          const g = Math.floor(rnd() * 7);
          out[g < 3 ? (`t${g}` as "t0") : "lit"] += d;
        }
      }
    }
  }
  return out;
}
const farWin = buildWindows(FAR, 77, 0.3);
const nearWin = buildWindows(NEAR, 4242, 0.42);

function Houses({ list }: { list: House[] }) {
  return (
    <>
      {list.map((b) => {
        const y = (b.base ?? GROUND) - b.h;
        return (
          <g key={b.x}>
            {b.kind === "tower" && <rect x={b.x + b.w * 0.34} y={y - 8} width={b.w * 0.32} height={9} className={`bk-b${b.tone}-s`} />}
            {b.kind === "glass" && <path d={`M${b.x + b.w / 2} ${y - 26}v28`} className="bk-line" strokeWidth={1.6} />}
            {b.kind === "step" && <rect x={b.x + 14} y={y - 12} width={b.w - 28} height={14} className={`bk-b${b.tone}`} />}
            <rect x={b.x} y={y} width={b.w} height={b.h} className={`bk-b${b.tone}`} />
            <rect x={b.x + b.w * 0.72} y={y} width={b.w * 0.28} height={b.h} className={`bk-b${b.tone}-s`} opacity={0.45} />
            {b.kind && <rect x={b.x - 2} y={y - 3} width={b.w + 4} height={4} className={`bk-b${b.tone}-s`} />}
            {b.kind === "panel" && Array.from({ length: Math.floor(b.w / 42) }, (_, i) => <rect key={i} x={b.x + 18 + i * 42} y={y + 6} width={2} height={b.h - 6} className={`bk-b${b.tone}-s`} opacity={0.8} />)}
          </g>
        );
      })}
    </>
  );
}

function Windows({ w }: { w: ReturnType<typeof buildWindows> }) {
  return (
    <>
      <path d={w.dark} className="bk-win" />
      <g className="bk-lights">
        <path d={w.lit} />
        <path d={w.t0} className="bk-tw bk-tw0" />
        <path d={w.t1} className="bk-tw bk-tw1" />
        <path d={w.t2} className="bk-tw bk-tw2" />
      </g>
    </>
  );
}

/* ---------- Достопримечательности ---------- */

/** Исторический музей на площади Ала-Тоо: белый мраморный куб на ступенях */
function Museum() {
  const x = 868, y = 462, w = 196, h = 84;
  return (
    <g>
      <rect x={x - 26} y={GROUND - 8} width={w + 52} height={8} className="bk-stone-s" />
      <rect x={x - 16} y={GROUND - 14} width={w + 32} height={7} className="bk-stone" />
      <rect x={x} y={y} width={w} height={h} className="bk-stone" />
      <rect x={x} y={y + 14} width={w} height={h - 28} className="bk-stone-s" opacity={0.55} />
      {Array.from({ length: 17 }, (_, i) => <rect key={i} x={x + 4 + i * 11.5} y={y + 14} width={4.6} height={h - 14} className="bk-stone" />)}
      <rect x={x + 62} y={y + h - 26} width={72} height={26} className="bk-win" />
      <rect x={x + 62} y={y + h - 26} width={72} height={26} className="bk-lit-static" />
      {[1, 2, 3, 4, 5].map((i) => <rect key={i} x={x + 62 + i * 12 - 1} y={y + h - 26} width={2} height={26} className="bk-stone" />)}
      <rect x={x - 5} y={y - 4} width={w + 10} height={18} className="bk-stone" />
      <rect x={x - 5} y={y + 11} width={w + 10} height={3} className="bk-stone-s" />
      <rect x={x} y={y + 14} width={w} height={h - 14} className="bk-uplight" />
    </g>
  );
}

/** Монумент Победы: три ребра юрты, сходящиеся к тундюку, и вечный огонь */
function Victory() {
  return (
    <g>
      <rect x={764} y={GROUND - 5} width={84} height={5} className="bk-stone-s" />
      <path d="M770 556C772 516 784 494 800 484M842 556C840 516 828 494 812 484M806 556C801 524 801 504 804 486" className="bk-rib" />
      <ellipse cx={806} cy={482} rx={17} ry={6} className="bk-ring" />
      <path d="M790 482h32M806 476v12" className="bk-ring" strokeWidth={1.4} />
    </g>
  );
}

/** Манас на коне перед музеем */
function Manas() {
  return (
    <g className="bk-bronze">
      <path d="M951 556l4-44h20l4 44z" className="bk-stone-s" />
      <rect x={951} y={508} width={28} height={5} className="bk-stone" />
      <path d="M952 508l1-9-2-5c0-5 4-7 9-7h9c3 0 5-2 6-5l3-7 3-2 1 2 4 4-1 3-4-1-1 7c0 4-1 6-3 8l1 12h-2l-3-11h-10l-3 11h-2l1-12-4-3-3 8 1 7z" />
      <path d="M949 494c-4 2-5 7-4 12l2-1c0-4 1-7 4-8z" />
      <path d="M962 488l1-12c0-3 2-4 4-4s4 2 4 5l3 5-1 2-4-3-1 8-1 7h-3v-7z" />
      <circle cx={967} cy={468} r={3} />
      <path d="M963 467l4-7 4 7z" />
      <path d="M972 482l8-20" stroke="currentColor" strokeWidth={1.2} />
    </g>
  );
}

function Wheel() {
  const spokes = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
  return (
    <svg viewBox="-70 -70 140 140" className="bk-wheel h-full w-full overflow-visible">
      <circle r={58} className="bk-wheel-line" strokeWidth={2.6} />
      <circle r={49} className="bk-wheel-line" strokeWidth={1.2} />
      {spokes.map((a) => <path key={a} d={`M0 0L${r1(Math.cos(a) * 58)} ${r1(Math.sin(a) * 58)}`} className="bk-wheel-line" strokeWidth={1.1} />)}
      {spokes.map((a, i) => <circle key={a} cx={r1(Math.cos(a) * 60)} cy={r1(Math.sin(a) * 60)} r={5.6} fill={["#E4574B", "#E9B44C", "#4FA3A5"][i % 3]} />)}
      {spokes.map((a) => <circle key={a} cx={r1(Math.cos(a + 0.26) * 58)} cy={r1(Math.sin(a + 0.26) * 58)} r={1.8} className="bk-bulb" />)}
      <circle r={6} className="bk-wheel-hub" />
    </svg>
  );
}

const rays = Array.from({ length: 20 }, (_, i) => `<path d='M39 7.5l1.5 5h-3z' transform='rotate(${i * 18} 39 24)'/>`).join("");
const FLAG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 78 48' preserveAspectRatio='none'><path fill='#E0202B' d='M0 0h78v48H0z'/><g fill='#FFD93B'>${rays}<circle cx='39' cy='24' r='10.6'/></g><g fill='none' stroke='#E0202B' stroke-width='1.3'><circle cx='39' cy='24' r='6.8'/><path d='M33 21c4 2.4 8 2.4 12 0M33 27c4-2.4 8-2.4 12 0M36.5 18.4c2 3.6 2 7.6 0 11.2M41.5 18.4c-2 3.6-2 7.6 0 11.2'/></g></svg>`,
)}")`;
const STRIPS = 16;

/** Флаг на площади: полоски качаются одна за другой и получается волна */
function Flag() {
  return (
    <div className="relative h-full w-full" style={{ ["--flag" as string]: FLAG }}>
      {Array.from({ length: STRIPS }, (_, i) => (
        <i
          key={i}
          className="bk-strip"
          style={{
            left: `${(i / STRIPS) * 100}%`,
            width: `${100 / STRIPS + 0.6}%`,
            backgroundImage: "var(--flag)",
            backgroundSize: `${STRIPS * 100}% 100%`,
            backgroundPosition: `${(i / (STRIPS - 1)) * 100}% 0`,
            animationDelay: `${-2.4 + i * 0.13}s`,
            ["--amp" as string]: `${r1((i / STRIPS) * 9)}%`,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- Деревья, облака, транспорт ---------- */

function Poplar() {
  return (
    <svg viewBox="0 0 20 80" className="h-full w-full overflow-visible" preserveAspectRatio="none">
      <path d="M9 66h2.4v14H9z" className="bk-trunk" />
      <path d="M10 0C17 18 19 40 16 60c-1 8-11 8-12 0C1 40 3 18 10 0z" className="bk-leaf" />
      <path d="M10 0C17 18 19 40 16 60c-.6 5-4 7-6 6C12 44 12 20 10 0z" className="bk-leaf-s" />
    </svg>
  );
}
function RoundTree() {
  return (
    <svg viewBox="0 0 44 50" className="h-full w-full overflow-visible">
      <path d="M20 30h4v20h-4z" className="bk-trunk" />
      <circle cx={13} cy={24} r={12} className="bk-leaf" /><circle cx={30} cy={25} r={12} className="bk-leaf-s" /><circle cx={22} cy={14} r={13} className="bk-leaf" />
    </svg>
  );
}
const TREES: [number, number, 0 | 1][] = [
  [4, 66, 0], [26, 78, 0], [108, 40, 1], [194, 70, 0], [366, 80, 0], [382, 62, 0], [470, 40, 1], [620, 74, 0], [726, 42, 1], [742, 76, 0],
  [1076, 38, 1], [1150, 40, 1], [1252, 78, 0], [1272, 66, 0], [1368, 44, 1], [1470, 72, 0], [1582, 80, 0],
];

function Cloud({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 220 70" className={`bk-cloud ${className}`} aria-hidden>
      <path d="M30 62c-18 0-26-10-26-20s10-19 24-17C34 10 52 4 68 10 80-2 108-2 118 14c16-8 38-2 42 12 20-4 40 4 44 18 3 12-8 18-22 18z" />
    </svg>
  );
}

function Car({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 64 22" className="h-full w-full overflow-visible">
      <path d="M62 10l60-6v20l-60-9z" className="bk-beam" />
      <path d="M2 17c0-5 2-7 9-8l8-7c1-1 3-1.6 5-1.600h13c3 0 5 .6 7 2.400l7 6c7 1 11 2.2 11 7.2 0 2-1 3-3 3H5c-2 0-3-1-3-2z" fill={color} />
      <path d="M14 9l7-5.500h8V9zM32 3.500h6c2 0 3 .3 4 1.300L47 9H32z" className="bk-glass" />
      <circle cx={15} cy={18} r={4.2} fill="#15171b" /><circle cx={48} cy={18} r={4.2} fill="#15171b" /><circle cx={15} cy={18} r={1.7} fill="#9aa0a8" /><circle cx={48} cy={18} r={1.7} fill="#9aa0a8" />
      <path d="M59 11h3v3h-3z" fill="#FFE9A8" /><path d="M2 12h2.500v3H2z" fill="#E4574B" />
    </svg>
  );
}
function Bus({ body, stripe, long = false }: { body: string; stripe: string; long?: boolean }) {
  const w = long ? 130 : 76;
  return (
    <svg viewBox={`0 0 ${w} 34`} className="h-full w-full overflow-visible">
      <path d={`M${w - 2} 22l64-6v20l-64-8z`} className="bk-beam" />
      <rect x={1} y={2} width={w - 2} height={27} rx={5} fill={body} />
      <path d={`M1 20h${w - 2}v4H1z`} fill={stripe} />
      <path d={long ? "M7 7h17v10H7zM28 7h17v10H28zM49 7h17v10H49zM70 7h17v10H70zM91 7h17v10H91zM112 7h16v10h-16z" : "M7 7h15v10H7zM26 7h15v10H26zM45 7h12v10H45zM60 7h14v10H60z"} className="bk-glass" />
      <circle cx={long ? 26 : 16} cy={29} r={5} fill="#15171b" /><circle cx={w - 20} cy={29} r={5} fill="#15171b" />
      <path d={`M${w - 4} 21h3v4h-3z`} fill="#FFE9A8" />
    </svg>
  );
}

/** Полоса движения: обёртка шириной со сцену едет целиком, поэтому анимация плавная даже на телефоне */
function Ride({ y, w, h, back = false, time, delay, children }: { y: number; w: number; h: number; back?: boolean; time: number; delay: number; children: ReactNode }) {
  return (
    <div className={`bk-ride ${back ? "bk-ride-back" : ""}`} style={{ top: `${(y / H) * 100}%`, height: `${(h / H) * 100}%`, animationDuration: `${time}s`, animationDelay: `${-delay}s` }}>
      <div className="h-full" style={{ width: `${(w / W) * 100}%`, transform: back ? "scaleX(-1)" : undefined }}>{children}</div>
    </div>
  );
}

const starRnd = rng(991);
const STARS = Array.from({ length: 90 }, (_, i) => ({ x: r1(starRnd() * 1600), y: r1(starRnd() * 560), r: r1(0.6 + starRnd() * 1.3), g: i % 3 }));

export function BishkekScene({ toggle = true, weather }: { toggle?: boolean; weather?: Weather | null }) {
  return (
    <SkyFrame toggle={toggle} wx={weather?.kind}>
      <div className="bk-sky bk-sky-day" />
      <div className="bk-sky bk-sky-evening" />
      <div className="bk-sky bk-sky-night" />
      <svg viewBox="0 0 1600 600" preserveAspectRatio="xMidYMin slice" className="bk-stars absolute inset-0 h-full w-full">
        {[0, 1, 2].map((g) => (
          <g key={g} className={`bk-star bk-tw${g}`}>{STARS.filter((s) => s.g === g).map((s) => <circle key={s.x} cx={s.x} cy={s.y} r={s.r} />)}</g>
        ))}
      </svg>
      <div className="bk-moon" />
      <div className="bk-plane">
        <svg viewBox="0 0 160 14" className="w-full"><path d="M0 8h118" className="bk-trail" /><path d="M120 6l14-1 6-5h3l-2 5 12 1c3 0 5 1 5 2s-2 2-5 2l-12 1-4 4h-3l1-4-15-1z" fill="#fff" /></svg>
      </div>

      <div className="bk-stage">
        <div className="bk-sun" />
        <div className="bk-layer" style={{ ["--d" as string]: 0.3 }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="bk-full">
            {BACK.map(([x, top, l, r, snow], i) => <Peak key={x} x={x} top={top} l={l} r={r} base={520} snow={snow} tone="a" seed={i * 97 + 13} />)}
          </svg>
        </div>
        <Cloud className="bk-cloud-1" />
        <Cloud className="bk-cloud-2" />
        <Cloud className="bk-cloud-3" />
        <div className="bk-layer" style={{ ["--d" as string]: 0.55 }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="bk-full">
            {FRONT.map(([x, top, l, r], i) => <Peak key={x} x={x} top={top} l={l} r={r} base={540} snow={0} tone="b" seed={i * 41 + 7} />)}
            <path d="M-60 500C120 455 260 490 420 476S760 440 960 474s360-8 700-16v110H-60z" className="bk-hill" />
          </svg>
          <div className="bk-haze" />
        </div>
        <div className="bk-birds">
          {[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 24 10" className="bk-bird"><path d="M1 3c4-3 8-1 11 4 3-5 7-7 11-4" /></svg>)}
        </div>

        <div className="bk-layer" style={{ ["--d" as string]: 0.8 }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="bk-full">
            <Houses list={FAR} />
            <Windows w={farWin} />
            {/* Опоры колеса обозрения */}
            <path d="M1208 480l-30 80M1208 480l30 80" className="bk-wheel-line" strokeWidth={4} />
            {/* Башенный кран на стройке */}
            <path d="M1440 560V300M1448 560V300M1440 540l8-16-8-16 8-16-8-16 8-16-8-16 8-16-8-16 8-16-8-16 8-16-8-16 8-16-8-16 8-16" className="bk-crane" />
          </svg>
          <At x={1138} y={410} w={140} h={140}><Wheel /></At>
          <At x={1384} y={280} w={190} h={60} className="bk-jib">
            <svg viewBox="0 0 190 60" className="h-full w-full overflow-visible"><path d="M0 20h180M4 26h170M60 0L4 20M60 0l110 20M60 0v26M16 20l10 6 10-6 10 6 10-6 10 6 10-6 10 6 10-6 10 6 10-6 10 6 10-6 10 6 10-6 10 6 10-6" className="bk-crane" /><path d="M0 18h20v14H0z" className="bk-crane-w" /><path d="M150 26v26m-4 0h8v6h-8z" className="bk-crane" /></svg>
          </At>
        </div>

        <div className="bk-layer" style={{ ["--d" as string]: 1 }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="bk-full">
            <Houses list={NEAR} />
            <Windows w={nearWin} />
            <Victory />
            <Museum />
            <Manas />
            <rect x={1108.5} y={358} width={3} height={202} className="bk-pole" /><circle cx={1110} cy={356} r={3} fill="#E9B44C" />
            <rect x={1098} y={GROUND - 6} width={24} height={6} className="bk-stone" />
            <rect x={-20} y={GROUND} width={W + 40} height={H - GROUND + 160} className="bk-pave" />
            <rect x={-20} y={572} width={W + 40} height={58} className="bk-road" />
            <path d={`M-20 601H${W + 20}`} className="bk-dash" />
            <rect x={-20} y={570} width={W + 40} height={2.5} className="bk-curb" /><rect x={-20} y={630} width={W + 40} height={2.5} className="bk-curb" />
          </svg>
          <At x={1111} y={362} w={78} h={48}><Flag /></At>
          <At x={799} y={540} w={14} h={17} className="bk-flame"><svg viewBox="0 0 14 17" className="h-full w-full"><path d="M7 0c1 4 6 6 6 11a6 6 0 0 1-12 0C1 8 4 7 4 4c1 1 2 2 2 3 1-2 1.5-4 1-7z" fill="#FF9F2E" /><path d="M7 7c1 2 3 3 3 5.500a3 3 0 0 1-6 0C4 10.5 6 10 7 7z" fill="#FFE08A" /></svg></At>
          {TREES.map(([x, h, round], i) => {
            const w = round ? h * 0.9 : h * 0.27;
            return <At key={x} x={x} y={GROUND + 6 - h} w={w} h={h} className="bk-tree" style={{ animationDelay: `${-i * 0.7}s`, animationDuration: `${4.5 + (i % 4)}s` }}>{round ? <RoundTree /> : <Poplar />}</At>;
          })}
          <Ride y={570} w={50} h={18} back time={26} delay={4}><Car color="#E9ECEF" /></Ride>
          <Ride y={561} w={102} h={27} back time={38} delay={24}><Bus long body="#2E9E6B" stripe="#F6F1E8" /></Ride>
          <Ride y={570} w={50} h={18} back time={30} delay={17}><Car color="#C29D5F" /></Ride>
          <Ride y={600} w={56} h={20} time={22} delay={9}><Car color="#C8443C" /></Ride>
          <Ride y={592} w={70} h={29} time={32} delay={27}><Bus body="#F6F1E8" stripe="#3F78B5" /></Ride>
          <Ride y={600} w={56} h={20} time={27} delay={1}><Car color="#3E5C86" /></Ride>
        </div>
      </div>
      {weather && <WeatherLayer weather={weather} />}
    </SkyFrame>
  );
}
