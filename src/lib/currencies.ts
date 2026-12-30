import type { Lang } from "./translate";

export type Rates = { date: string | null; values: Record<string, number> };

/** per — за сколько единиц показываем курс, чтобы не читать «0,19» */
export const CURRENCIES = [
  { code: "USD", sign: "$", name: "Доллар США", per: 1 },
  { code: "EUR", sign: "€", name: "Евро", per: 1 },
  { code: "RUB", sign: "₽", name: "Российский рубль", per: 1 },
  { code: "KZT", sign: "₸", name: "Казахстанский тенге", per: 100 },
  { code: "CNY", sign: "¥", name: "Китайский юань", per: 1 },
  { code: "TRY", sign: "₺", name: "Турецкая лира", per: 1 },
  { code: "AED", sign: "د.إ", name: "Дирхам ОАЭ", per: 1 },
] as const;

/** Валюта, которую скорее всего ждёт посетитель с этим языком */
export const CURRENCY_BY_LANG: Record<Lang, string> = { ru: "RUB", ky: "EUR", en: "EUR", tr: "TRY", zh: "CNY", de: "EUR", fr: "EUR", ar: "AED" };

export const convert = (amount: number, from: string, to: string, values: Record<string, number>) =>
  (amount * (from === "KGS" ? 1 : values[from])) / (to === "KGS" ? 1 : values[to]);
