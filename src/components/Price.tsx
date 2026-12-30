"use client";

import { objectPrice } from "@/lib/format";
import { useRates } from "./Rates";
import { useApp } from "./Providers";

/** Цена в выбранной валюте; под ней — во второй валюте */
export function Price({ p, className = "", secondaryClassName = "", showSecondary = true }: {
  p: { type: string; priceUsd: number; priceKgs: number | null };
  className?: string;
  secondaryClassName?: string;
  showSecondary?: boolean;
}) {
  const { currency: selected, currencyChosen } = useApp();
  const rate = useRates().values.USD;
  // Пока валюту не переключили, первой стоит та, в которой цену назвал риелтор
  const currency = !currencyChosen && p.priceKgs ? "KGS" : selected;
  const other = currency === "USD" ? "KGS" : "USD";
  return (
    <span className="inline-flex flex-col">
      <span key={currency} className={`${currencyChosen ? "animate-drop" : ""} ${className}`}>{objectPrice(p, currency, true, rate)}</span>
      {showSecondary && <span className={`text-sm text-graphite-500 ${secondaryClassName}`}>{other === "KGS" && p.priceKgs ? "" : "≈ "}{objectPrice(p, other, false, rate)}</span>}
    </span>
  );
}

export function CurrencyToggle({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useApp();
  return (
    <div role="group" aria-label="Валюта цен" className={`inline-flex rounded-full border border-current/20 p-0.5 text-xs font-semibold ${className}`}>
      {(["USD", "KGS"] as const).map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => setCurrency(c)}
          aria-pressed={currency === c}
          className={`rounded-full px-3 py-1.5 transition ${currency === c ? "bg-brand-500 text-white" : "opacity-70 hover:opacity-100"}`}
        >
          {c === "USD" ? "$" : "сом"}
        </button>
      ))}
    </div>
  );
}
