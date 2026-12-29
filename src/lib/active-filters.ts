import type { CatalogParams } from "./properties";
import { FLOOR_OPTIONS, ROOM_OPTIONS } from "./options";

const label = (list: readonly { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? v;
const range = (name: string, unit = "") => ({
  ot: (v: string) => `${name} от ${v}${unit}`,
  do: (v: string) => `${name} до ${v}${unit}`,
});
const price = range("Цена", " $");
const area = range("Площадь", " м²");
const floors = range("Этажей в доме");

const LABELS: Partial<Record<keyof CatalogParams, (v: string) => string>> = {
  q: (v) => `«${v}»`,
  rayon: (v) => v,
  komnaty: (v) => label(ROOM_OPTIONS, v),
  etazh: (v) => (/^\d+$/.test(v) ? `Этаж: ${label(FLOOR_OPTIONS, v)}` : v),
  klass: (v) => `Класс: ${v}`,
  seriya: (v) => v,
  remont: (v) => v,
  cenaOt: price.ot, cenaDo: price.do,
  ploshchadOt: area.ot, ploshchadDo: area.do,
  etazheyOt: floors.ot, etazheyDo: floors.do,
  nePervyy: () => "Не первый этаж",
  nePosledniy: () => "Не последний этаж",
};

/** Выбранные фильтры и ссылки, которые убирают каждый из них по отдельности */
export function activeFilters(params: CatalogParams) {
  const pairs = Object.entries(params).flatMap(([k, v]) => [v ?? []].flat().map((x) => [k, x] as [keyof CatalogParams, string]));
  return pairs.flatMap(([k, v], i) => {
    const text = LABELS[k]?.(v);
    if (!text) return [];
    const qs = new URLSearchParams(pairs.filter((_, j) => j !== i)).toString();
    return [{ text, href: qs ? `/katalog?${qs}` : "/katalog" }];
  });
}
