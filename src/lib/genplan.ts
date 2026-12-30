/**
 * Генеральный план Бишкека до 2050 года.
 * Источник: основной чертёж с изменениями по постановлению Кабинета министров № 721 от 27 октября 2026 года (файл из публикации Kaktus.media).
 * На сайте мэрии genplan.bishkek.gov.kg на декабрь 2026 года лежит прежняя редакция (№ 283 от 25 апреля 2026 года). Они сверены: отличаются только места из GENPLAN_CHANGES.
 * Чертёж нарезан на картинки скриптами из scripts/genplan. При смене чертежа меняется папка (version) и дата ниже.
 */
export const GENPLAN = {
  version: "2026-10",
  /** Границы чертежа: юго-запад и северо-восток */
  bounds: [[42.7111, 74.3927], [43.0924, 74.7295]] as [[number, number], [number, number]],
  source: "https://genplan.bishkek.gov.kg/ru",
};

/** Код зоны — это значение точки в картинках public/genplan/<version>/zones */
export type Zone = { id: number; color: string; title: string; note: string; group: "home" | "work" | "green" | "other" };

export const ZONES: Zone[] = [
  { id: 1, color: "#FFEB7B", group: "home", title: "Частные дома", note: "Зона индивидуальной жилой застройки" },
  { id: 2, color: "#F3B34F", group: "home", title: "Дома до 4 этажей", note: "Зона малоэтажной жилой застройки, до 4 этажей с мансардой" },
  { id: 3, color: "#EF965C", group: "home", title: "Дома 5–8 этажей", note: "Зона среднеэтажной жилой застройки, от 5 до 8 этажей с мансардой" },
  { id: 4, color: "#FE6C6C", group: "home", title: "Дома от 9 этажей", note: "Зона многоэтажной жилой застройки, 9 этажей и выше" },
  { id: 5, color: "#E75347", group: "home", title: "Дома выше 14 этажей", note: "Зона высотной жилой застройки, больше 14 этажей" },
  { id: 6, color: "#B157AF", group: "work", title: "Бизнес и торговля", note: "Многофункциональная общественно-деловая зона" },
  { id: 7, color: "#D66B99", group: "work", title: "Школы, больницы, учреждения", note: "Зона специализированной общественной застройки" },
  { id: 8, color: "#AB7D7D", group: "work", title: "Производство и склады", note: "Производственная и коммунально-складская зона" },
  { id: 9, color: "#8382AA", group: "work", title: "Инженерные сети", note: "Зона инженерной инфраструктуры" },
  { id: 10, color: "#9C9C9C", group: "work", title: "Транспорт", note: "Зона транспортной инфраструктуры" },
  { id: 13, color: "#00A884", group: "green", title: "Парки и скверы", note: "Зона озеленения общего пользования: парки, скверы, бульвары, городские леса" },
  { id: 12, color: "#87CCB0", group: "green", title: "Природа и прогулки", note: "Зона рекреационного назначения" },
  { id: 14, color: "#71BFD6", group: "green", title: "Зона отдыха", note: "Зона отдыха" },
  { id: 17, color: "#8AC686", group: "green", title: "Специальное озеленение", note: "Зона озеленения специального назначения" },
  { id: 18, color: "#8AAC62", group: "green", title: "Питомники", note: "Зона озеленения специального назначения (питомники)" },
  { id: 20, color: "#D1F8FD", group: "green", title: "Вода", note: "Зона акваторий: реки, каналы, водохранилища" },
  { id: 11, color: "#FFFFCF", group: "other", title: "Сельское хозяйство", note: "Зона сельскохозяйственного использования" },
  { id: 16, color: "#7D9645", group: "other", title: "Кладбища", note: "Зона кладбищ" },
  { id: 15, color: "#CDCDEF", group: "other", title: "Особое назначение", note: "Зона особого назначения, сбор и переработка отходов" },
  { id: 19, color: "#DFEAFE", group: "other", title: "Режимные территории", note: "Зона режимных территорий" },
  { id: 21, color: "#CDE7DE", group: "other", title: "Зона не установлена", note: "Территория, для которой функциональная зона не установлена" },
];

export const ZONE_GROUPS = [
  { key: "home", title: "Жильё" },
  { key: "work", title: "Дела и город" },
  { key: "green", title: "Зелень и вода" },
  { key: "other", title: "Другое" },
] as const;

/** Улицы на чертеже закрашены поверх зон */
export const ROAD = 200;

/** Что изменило постановление № 721 от 27 октября 2026 года: проверено сравнением двух чертежей */
export const GENPLAN_CHANGES = [
  "Ул. Патриса Лумумбы, 54/б, и участок рядом: озеленение стало общественно-деловой зоной.",
  "Октябрьский район, контур № 151: разрешены многоэтажные дома, бизнес, производство и склады.",
  "Контуры № 201 и 202: 7,9 га сельхозземли переведены под общественную застройку, планируется школа.",
  "Первомайский район, контуры № 169 и 171: производственная зона.",
];

const point = (lat: number, lng: number, z: number, size: number) => {
  const n = 2 ** z * size;
  const s = Math.sin((lat * Math.PI) / 180);
  return [((lng + 180) / 360) * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
};

/** Номер картинки зон и точка на ней */
export function zonePixel(lat: number, lng: number) {
  const [x, y] = point(lat, lng, 15, 512);
  return { url: `/genplan/${GENPLAN.version}/zones/${Math.floor(x / 512)}/${Math.floor(y / 512)}.png`, x: Math.floor(x % 512), y: Math.floor(y % 512) };
}

export const insideGenplan = (lat: number, lng: number) => {
  const [[s, w], [n, e]] = GENPLAN.bounds;
  return lat >= s && lat <= n && lng >= w && lng <= e;
};
