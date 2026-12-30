"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { CURRENCIES, CURRENCY_BY_LANG, convert, type Rates } from "@/lib/currencies";
import { formatNumber } from "@/lib/format";
import { USD_KGS_RATE } from "@/lib/site";
import { useLanguage } from "./Language";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const RatesContext = createContext<Rates>({ date: null, values: { USD: USD_KGS_RATE } });
export const useRates = () => useContext(RatesContext);

export function RatesProvider({ rates, children }: { rates: Rates; children: React.ReactNode }) {
  return <RatesContext.Provider value={rates}>{children}</RatesContext.Provider>;
}

const useList = () => {
  const { date, values } = useRates();
  return { date, values, list: CURRENCIES.filter((c) => values[c.code]) };
};
const signOf = (code: string) => CURRENCIES.find((c) => c.code === code)?.sign ?? "сом";
/** Крупные суммы без копеек, курсы с двумя знаками */
const show = (n: number) => (n >= 1000 ? formatNumber(n) : n.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

/** Цифры прокручиваются, как на табло: барабан от 0 до 9 под каждую цифру */
export function Rolling({ value, className = "" }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setOn(true);
      io.disconnect();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const chars = [...value];
  return (
    <span ref={ref} data-no-t dir="ltr" className={`rolling inline-flex whitespace-pre ${className}`}>
      <span className="sr-only">{value}</span>
      {/* Ключ считаем справа: при 9 999 → 10 000 разряды остаются на своих местах */}
      {chars.map((c, i) => /\d/.test(c) ? (
        <span key={`d${chars.length - i}`} aria-hidden className="roll">
          <span style={{ transform: `translateY(${on ? -Number(c) * 10 : 0}%)`, transitionDelay: `${i * 45}ms` }}>
            {"0123456789".split("").map((d) => <span key={d}>{d}</span>)}
          </span>
        </span>
      ) : <span key={`c${chars.length - i}`} aria-hidden>{c}</span>)}
    </span>
  );
}

/** Узкая полоска с курсами под поиском: ведёт к конвертеру */
export function RatesStrip() {
  const { list, values, date } = useList();
  if (!date) return null;
  return (
    <a href="#kurs" aria-label="Курс валют: открыть конвертер" className="group mt-4 flex items-center gap-4 overflow-x-auto rounded-2xl border border-graphite-900/5 bg-white px-5 py-3 text-sm shadow-card transition [scrollbar-width:none] hover:border-brand-500/50 md:rounded-full">
      <span className="flex shrink-0 items-center gap-2 font-semibold"><i className="live-dot" aria-hidden />Курс валют</span>
      {list.map((c) => (
        <span key={c.code} className="flex shrink-0 items-center gap-1.5">
          <b className="font-semibold text-brand-600" data-no-t>{c.per > 1 ? `${c.per} ` : ""}{c.sign}</b>
          <Rolling value={show(values[c.code] * c.per)} />
        </span>
      ))}
      <span className="ms-auto hidden shrink-0 text-xs text-graphite-500 lg:block">{`Нацбанк КР, ${date}`}</span>
    </a>
  );
}

/** Курсы и конвертер */
export function RatesSection() {
  const { list, values, date } = useList();
  const [amount, setAmount] = useState("100000");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("KGS");
  const [turns, setTurns] = useState(0);
  if (!date) return null;

  const n = Math.min(1e12, Number(amount) || 0);
  const result = convert(n, from, to, values);
  const swap = () => {
    setFrom(to);
    setTo(from);
    setTurns((t) => t + 1);
  };
  const pick = (code: string) => {
    if (code === to) setTo(from);
    setFrom(code);
  };
  const select = (id: string, label: string, value: string, set: (v: string) => void) => (
    <select id={id} aria-label={label} value={value} onChange={(e) => set(e.target.value)} className="field field-dark !w-auto shrink-0 !px-3 !py-2 font-semibold">
      <option value="KGS">KGS</option>
      {list.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
    </select>
  );

  return (
    <section id="kurs" className="aurora bg-graphite-950 py-20 text-mist-50 md:py-28">
      <div className="container">
        <SectionHeading light eyebrow="Курс валют" title="Узнайте цену в своей валюте" text="Официальный курс Национального банка Кыргызстана. Нажмите на валюту, и она появится в конвертере." />
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {list.map((c, i) => (
              <li key={c.code} className={i === 0 ? "col-span-full" : ""}>
                <Reveal delay={i * 70} className="h-full">
                  <button type="button" onClick={() => pick(c.code)} aria-pressed={from === c.code} className={`group h-full w-full rounded-3xl border p-4 text-start transition duration-500 hover:-translate-y-1 md:p-5 ${from === c.code ? "border-brand-400 bg-brand-500/25" : "border-white/10 bg-white/5 hover:border-brand-500/60 hover:bg-white/10"}`}>
                    <span className="flex items-center justify-between">
                      <span key={from === c.code ? "on" : "off"} data-no-t aria-hidden className={`coin ${from === c.code ? "coin-flip" : ""}`}>{c.sign}</span>
                      <span className="text-xs font-semibold text-mist-100/50" data-no-t>{c.code}</span>
                    </span>
                    <span className="mt-4 block text-xs text-mist-100/60">{c.name}{c.per > 1 && <span data-no-t dir="ltr"> × {c.per}</span>}</span>
                    <span className="mt-1 flex items-baseline gap-1.5"><Rolling value={show(values[c.code] * c.per)} className={`font-serif font-medium ${i === 0 ? "text-5xl" : "text-3xl"}`} /> <small className="text-xs text-mist-100/60">сом</small></span>
                  </button>
                </Reveal>
              </li>
            ))}
          </ul>

          <Reveal from="right" className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur md:p-8">
            <h3 className="font-serif text-2xl">Конвертер</h3>
            <label htmlFor="kurs-sum" className="mt-6 block text-sm text-mist-100/60">У меня есть</label>
            <div className="mt-2 flex gap-2">
              <input id="kurs-sum" inputMode="numeric" autoComplete="off" value={formatNumber(n)} onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 12))} className="field field-dark min-w-0 flex-1 !py-2 !text-xl font-semibold" />
              {select("kurs-from", "Из какой валюты", from, (v) => { if (v === to) setTo(from); setFrom(v); })}
            </div>
            <div className="my-4 flex items-center gap-4">
              <span className="h-px flex-1 bg-white/10" />
              <button type="button" onClick={swap} aria-label="Поменять валюты местами" className="grid h-12 w-12 place-items-center rounded-full bg-brand-500 text-white shadow-lift transition hover:bg-brand-600 active:scale-90">
                <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 transition-transform duration-500" style={{ transform: `rotate(${turns * 180}deg)` }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5" /></svg>
              </button>
              <span className="h-px flex-1 bg-white/10" />
            </div>
            <p className="text-sm text-mist-100/60" id="kurs-res">Это примерно</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <output aria-labelledby="kurs-res" htmlFor="kurs-sum kurs-from kurs-to" className="min-w-0 overflow-hidden font-serif text-[clamp(1.6rem,7vw,2.5rem)] font-medium leading-tight text-sun lg:text-4xl"><Rolling value={show(result)} /></output>
              {select("kurs-to", "В какую валюту", to, (v) => { if (v === from) setFrom(to); setTo(v); })}
            </div>
            <p className="mt-6 text-xs leading-relaxed text-mist-100/50">{`Курс на ${date}. `}<span>Лира и дирхам обновляются раз в неделю. В банках и обменниках курс может немного отличаться.</span></p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** Цена квартиры в валюте посетителя: по умолчанию подходит к языку сайта */
export function PriceElsewhere({ usd, kgs }: { usd: number; kgs: number | null }) {
  const { list, values, date } = useList();
  const { lang } = useLanguage();
  const [picked, setPicked] = useState<string | null>(null);
  const code = picked ?? CURRENCY_BY_LANG[lang];
  const rest = list.filter((c) => c.code !== "USD");
  if (!date || !values[code]) return null;
  const sum = kgs ? convert(kgs, "KGS", code, values) : convert(usd, "USD", code, values);
  return (
    <div className="mt-4 rounded-2xl bg-mist-100 p-3">
      <p className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-graphite-500">В другой валюте</span>
        <span dir="ltr" className="flex items-baseline gap-1 font-semibold" data-no-t>≈ <Rolling value={show(sum)} /> {signOf(code)}</span>
      </p>
      <div role="group" aria-label="Валюта пересчёта" className="mt-2 flex gap-1">
        {rest.map((c) => (
          <button key={c.code} type="button" aria-label={c.name} title={c.name} aria-pressed={c.code === code} onClick={() => setPicked(c.code)} className={`h-9 flex-1 rounded-lg text-sm font-semibold transition active:scale-95 ${c.code === code ? "bg-brand-500 text-white" : "bg-white hover:text-brand-600"}`}><span data-no-t>{c.sign}</span></button>
        ))}
      </div>
    </div>
  );
}
