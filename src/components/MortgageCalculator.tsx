"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { useApp } from "./Providers";

function Slider({ id, label, value, min, max, step, onChange, display }: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium text-graphite-700">{label}</label>
        <output htmlFor={id} className="font-semibold text-graphite-950">{display}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-3 w-full"
        style={{ background: `linear-gradient(to right, #C29D5F ${pct}%, #E6DDCC ${pct}%)` }}
      />
    </div>
  );
}

export function MortgageCalculator({ defaultPrice = 90000, compact = false }: { defaultPrice?: number; compact?: boolean }) {
  const { currency } = useApp();
  const [price, setPrice] = useState(defaultPrice);
  const [downPct, setDownPct] = useState(30);
  const [rate, setRate] = useState(14);
  const [years, setYears] = useState(15);

  const { monthly, loan, total, overpay } = useMemo(() => {
    const loan = price * (1 - downPct / 100);
    const n = years * 12;
    const r = rate / 100 / 12;
    const monthly = r === 0 ? loan / n : (loan * r) / (1 - Math.pow(1 + r, -n));
    const total = monthly * n;
    return { monthly, loan, total, overpay: total - loan };
  }, [price, downPct, rate, years]);

  const fmt = (usd: number) => formatPrice(Math.round(usd), currency);
  const maxPrice = Math.max(1_000_000, defaultPrice * 2);

  return (
    <div className={`grid gap-8 ${compact ? "" : "lg:grid-cols-[1.2fr_1fr]"}`}>
      <div className="space-y-7">
        <div>
          <label htmlFor="mc-price" className="text-sm font-medium text-graphite-700">Стоимость недвижимости, $</label>
          <input
            id="mc-price"
            type="number"
            min={5000}
            max={maxPrice}
            step={1000}
            value={price}
            onChange={(e) => setPrice(Math.min(maxPrice, Math.max(0, Number(e.target.value) || 0)))}
            className="field mt-2"
          />
        </div>
        <Slider id="mc-down" label="Первоначальный взнос" value={downPct} min={10} max={90} step={5} onChange={setDownPct} display={`${downPct}% · ${fmt((price * downPct) / 100)}`} />
        <Slider id="mc-rate" label="Процентная ставка, годовых" value={rate} min={4} max={24} step={0.5} onChange={setRate} display={`${rate.toLocaleString("ru-RU")}%`} />
        <Slider id="mc-years" label="Срок кредита" value={years} min={1} max={25} step={1} onChange={setYears} display={`${years} ${years % 10 === 1 && years !== 11 ? "год" : years % 10 >= 2 && years % 10 <= 4 && (years < 10 || years > 20) ? "года" : "лет"}`} />
      </div>

      <div className="flex flex-col justify-between rounded-2xl bg-graphite-950 p-7 text-milk-50">
        <div>
          <p className="text-sm text-milk-100/60">Ежемесячный платёж</p>
          <p className="mt-1 font-serif text-5xl font-medium text-gold-400" aria-live="polite">{fmt(monthly)}</p>
          <dl className="mt-7 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-white/10 pb-3"><dt className="text-milk-100/60">Сумма кредита</dt><dd className="font-semibold">{fmt(loan)}</dd></div>
            <div className="flex justify-between gap-4 border-b border-white/10 pb-3"><dt className="text-milk-100/60">Переплата по процентам</dt><dd className="font-semibold">{fmt(overpay)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-milk-100/60">Общая сумма выплат</dt><dd className="font-semibold">{fmt(total)}</dd></div>
          </dl>
        </div>
        <div className="mt-8">
          <Link href="/kontakty#forma" className="btn-gold w-full">Получить консультацию по ипотеке</Link>
          <p className="mt-3 text-xs leading-relaxed text-milk-100/50">Расчёт предварительный, аннуитетный платёж. Точные условия зависят от банка и вашей кредитной истории.</p>
        </div>
      </div>
    </div>
  );
}
