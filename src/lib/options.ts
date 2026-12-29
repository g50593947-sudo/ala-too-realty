/** Варианты характеристик объекта: общие для админки, фильтров каталога и форм */

export const ROOM_OPTIONS = [
  { value: "0", label: "Студия" },
  { value: "1", label: "1 комната" },
  { value: "2", label: "2 комнаты" },
  { value: "3", label: "3 комнаты" },
  { value: "4", label: "4 комнаты" },
  { value: "5", label: "5 комнат" },
  { value: "6", label: "6 комнат и более" },
] as const;

export const FLOOR_TYPES = ["Цокольный", "Пентхаус", "Мансарда"] as const;
export const HOUSING_CLASSES = ["Эконом", "Комфорт", "Комфорт+", "Бизнес", "Премиум"] as const;
export const SERIES = [
  "Элитка", "Индивидуальный проект", "108 серия", "107 серия", "106 серия улучшенная", "106 серия", "105 серия", "104 серия",
  "103 серия", "Хрущёвка", "Гостиничный тип", "Сталинка", "Малосемейка", "Общежитие", "77 серия",
] as const;
export const FURNITURE = ["С мебелью полностью", "С мебелью частично", "Без мебели"] as const;
export const REPAIRS = [
  "Свежий ремонт", "Евроремонт", "Дизайнерский ремонт", "Косметический ремонт", "Требуется ремонт", "Старый ремонт", "ПСО (под самоотделку)",
] as const;

/** Начиная с этого этажа фильтр объединяет всё в «30 и выше» */
export const TOP_FLOOR = 30;
export const FLOOR_OPTIONS = [
  ...Array.from({ length: TOP_FLOOR - 1 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) })),
  { value: String(TOP_FLOOR), label: `${TOP_FLOOR} и выше` },
  ...FLOOR_TYPES.map((t) => ({ value: t as string, label: t as string })),
];

export type SpecField =
  | "rooms" | "floor" | "floorsTotal" | "housingClass" | "series" | "condition" | "furniture" | "landArea" | "yearBuilt" | "complex" | "completion";

const FLAT: SpecField[] = ["rooms", "floor", "floorsTotal", "housingClass", "series", "condition", "furniture", "yearBuilt", "complex"];
const HOUSE: SpecField[] = ["rooms", "floorsTotal", "housingClass", "condition", "furniture", "landArea", "yearBuilt"];
const BY_TYPE: Record<string, SpecField[]> = {
  apartment: FLAT,
  newbuild: [...FLAT, "completion"],
  house: HOUSE,
  rent_apartment: FLAT,
  rent_house: HOUSE,
  daily: ["rooms", "floor", "floorsTotal", "condition", "furniture"],
  commercial: ["rooms", "floor", "floorsTotal", "condition", "yearBuilt", "complex"],
  land: ["landArea"],
};

/** Есть ли у этого типа недвижимости такая характеристика (без типа — показываем всё) */
export const hasField = (type: string | undefined, field: SpecField) => !type || (BY_TYPE[type] ?? FLAT).includes(field);

export type FacetKey = "rayon" | "komnaty" | "etazh" | "klass" | "seriya" | "remont" | "mebel";
/** Сколько активных объектов у каждого варианта фильтра */
export type Facets = Record<FacetKey, Record<string, number>>;
