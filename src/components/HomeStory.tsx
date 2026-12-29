import Link from "next/link";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { ArrowIcon } from "./icons";

const LINE = { pathLength: 1, className: "sketch" } as const;
const kerege = Array.from({ length: 10 }, (_, i) => 46 + i * 15);

function Yurt() {
  return (
    <svg viewBox="0 0 240 170" className="w-full" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M44 92h152v56H44z" className="tint fill-mist-200" />
      <path d="M36 92C52 52 84 34 120 34s68 18 84 58z" className="tint fill-white" />
      {/* Кереге — решётка стен, уук — жерди купола */}
      {kerege.map((x) => <path key={x} {...LINE} d={`M${x} 146l14-52M${x + 14} 146l-14-52`} strokeWidth="1.6" opacity=".55" />)}
      {[56, 78, 100, 140, 162, 184].map((x) => <path key={x} {...LINE} d={`M${x} 90L${120 + (x - 120) * 0.2} 36`} strokeWidth="2" opacity=".7" />)}
      <path {...LINE} d="M36 92C52 52 84 34 120 34s68 18 84 58zM44 92v56h152V92" />
      <path d="M36 90h168v9H36z" className="tint fill-brand-500" />
      <path d="M103 104h34v44h-34z" className="tint fill-brand-600" /><path d="M120 112l9 13-9 13-9-13z" className="tint fill-sun" />
      <ellipse cx="120" cy="34" rx="20" ry="6" className="tint fill-sun" /><path {...LINE} d="M100 34c0-9 9-14 20-14s20 5 20 14M120 20v14" />
      <g className="smoke stroke-graphite-400"><path d="M120 14c-6-5 6-8 0-14" /></g>
    </svg>
  );
}
function House() {
  return (
    <svg viewBox="0 0 240 170" className="w-full" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M52 82h136v66H52z" className="tint fill-white" /><path d="M38 84 120 26l82 58z" className="tint fill-brand-500" />
      <path {...LINE} d="M52 84v64h136V84" /><path {...LINE} d="M38 84 120 26l82 58zM160 53V32h14v31" />
      <path d="M106 108h28v40h-28z" className="tint fill-brand-600" />
      <path d="M66 100h26v24H66zM148 100h26v24h-26z" className="tint lamp fill-sun" /><path {...LINE} d="M66 100h26v24H66zM148 100h26v24h-26zM79 100v24M161 100v24" strokeWidth="2" />
      <circle cx="120" cy="64" r="9" className="tint fill-sun" />
      <g className="smoke stroke-graphite-400"><path d="M167 26c-6-5 6-8 0-14" /></g>
    </svg>
  );
}
function Tower() {
  return (
    <svg viewBox="0 0 240 170" className="w-full" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {[0, 1, 2, 3, 4, 5, 6].map((f) => (
        <g key={f} className="floor" style={{ ["--i" as string]: f }}>
          <path d={`M88 ${130 - f * 18}h64v18H88z`} className="fill-white" stroke="currentColor" />
          {[96, 113, 130].map((x, i) => <path key={x} d={`M${x} ${134 - f * 18}h11v9h-11z`} className={(f * 2 + i) % 3 ? "fill-brand-300" : "lamp fill-sun"} style={{ animationDelay: `${-(f + i) * 0.9}s` }} />)}
        </g>
      ))}
      <path d="M46 76h42v72H46z" className="tint fill-brand-500" /><path d="M54 86h10v9H54zM70 86h10v9H70zM54 104h10v9H54zM70 104h10v9H70zM54 122h10v9H54zM70 122h10v9H70z" className="tint fill-white" />
      <path d="M152 98h46v50h-46z" className="tint fill-brand-600" /><path d="M162 108h10v9h-10zM180 108h10v9h-10zM162 126h10v9h-10zM180 126h10v9h-10z" className="tint fill-sun" />
      <path {...LINE} d="M46 148V76h42M152 98h46v50M88 22l32-14 32 14" />
    </svg>
  );
}

const STEPS = [
  { art: Yurt, title: "Участок под свой дом", text: "Место, где всё начнётся с нуля", href: "/katalog/uchastki" },
  { art: House, title: "Готовый дом", text: "Со двором и видом на горы", href: "/katalog/doma" },
  { art: Tower, title: "Новостройка", text: "Квартира в городе с новым подъездом", href: "/katalog/novostroyki" },
];

/** От юрты до новостройки: рисунки строятся на глазах, каждый ведёт в свой раздел */
export function HomeStory() {
  return (
    <section aria-label="От юрты до новостройки" className="relative overflow-hidden bg-mist-100 py-20 md:py-28">
      <div className="ornament absolute inset-x-0 top-0 text-brand-500" />
      <div className="container">
        <SectionHeading center eyebrow="Наш дом" title="От юрты до новостройки" text="Дом у каждого свой. Поможем найти ваш." />
        <div className="mt-12 grid gap-5 md:grid-cols-3 md:gap-7">
          {STEPS.map(({ art: Art, title, text, href }, i) => (
            <Reveal key={href} delay={i * 180} className="h-full">
              <Link href={href} data-tilt className="group flex h-full flex-col rounded-3xl bg-white p-6 text-graphite-900 shadow-card transition duration-500 hover:shadow-lift">
                <Art />
                <span className="-mx-6 h-1 bg-gradient-to-r from-transparent via-brand-300 to-transparent" />
                <span className="mt-5 flex items-center justify-between gap-3 font-serif text-2xl font-semibold">{title}<ArrowIcon className="h-5 w-5 shrink-0 text-brand-500 transition duration-300 group-hover:translate-x-1.5" /></span>
                <span className="mt-1 text-graphite-600">{text}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
      <div className="ornament absolute inset-x-0 bottom-0 rotate-180 text-brand-500" />
    </section>
  );
}
