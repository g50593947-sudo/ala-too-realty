import { USD_KGS_RATE } from "./site";

export type Currency = "USD" | "KGS";

const nf = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

export function formatPrice(usd: number, currency: Currency) {
  if (currency === "KGS") return `${nf.format(Math.round((usd * USD_KGS_RATE) / 1000) * 1000)} сом`;
  return `$${nf.format(usd)}`;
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
  rooms ? `${rooms} ${plural(rooms, ["комната", "комнаты", "комнат"])}` : "";

export function formatDate(d: Date) {
  return new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bishkek" }).format(d);
}
