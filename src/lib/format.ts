import { USD_KGS_RATE, typeByValue } from "./site";

export type Currency = "USD" | "KGS";

const nf = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

export function formatPrice(usd: number, currency: Currency, rate = USD_KGS_RATE) {
  if (currency === "KGS") {
    const kgs = usd * rate;
    // Небольшие суммы (аренда, платежи) округляем точнее
    const step = kgs < 100_000 ? 100 : 500;
    return `${nf.format(Math.round(kgs / step) * step)} сом`;
  }
  return `$${nf.format(usd)}`;
}

type Priced = { type: string; priceUsd: number; priceKgs: number | null };

/** Цена объекта: сомы — точные, если их указали; у аренды — «/ мес.» или «/ сутки» */
export function objectPrice(p: Priced, currency: Currency, withUnit = true, rate = USD_KGS_RATE) {
  const price = currency === "KGS" && p.priceKgs ? `${nf.format(p.priceKgs)} сом` : formatPrice(p.priceUsd, currency, rate);
  const unit = typeByValue(p.type)?.unit;
  return unit && withUnit ? `${price} / ${unit}` : price;
}

export const formatNumber = (n: number, digits = 0) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: digits }).format(n);

export function plural(n: number, forms: [string, string, string]) {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return forms[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
  return forms[2];
}

export const roomsLabel = (rooms?: number | null) =>
  rooms === 0 ? "Студия" : rooms ? `${rooms} ${plural(rooms, ["комната", "комнаты", "комнат"])}` : "";

/** «13 из 14», «Мансарда, 5 из 5», «Цокольный» */
export function floorLabel(p: { floor: number | null; floorsTotal: number | null; floorType: string | null }) {
  const n = p.floor ? `${p.floor}${p.floorsTotal ? ` из ${p.floorsTotal}` : ""}` : "";
  return [p.floorType, n].filter(Boolean).join(", ") || null;
}

export function formatDate(d: Date) {
  return new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bishkek" }).format(d);
}
