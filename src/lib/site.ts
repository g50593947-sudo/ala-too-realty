/**
 * Основные настройки сайта.
 * ВНИМАНИЕ: все контакты ниже — демонстрационные. Замените их на реальные данные агентства.
 */
export const SITE = {
  name: "Ала-Тоо Недвижимость",
  shortName: "Ала-Тоо",
  tagline: "Агентство недвижимости в Бишкеке",
  description:
    "Агентство недвижимости «Ала-Тоо» в Бишкеке: продажа квартир, частных домов, новостроек, коммерческой недвижимости и земельных участков. Юридическая проверка, ипотека, сопровождение сделки.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  // Демонстрационные контакты
  phone: "+996 555 000 101",
  phoneHref: "tel:+996555000101",
  whatsapp: "996555000101",
  instagram: "ala_too_realty_demo",
  email: "info@ala-too-realty.demo",
  address: "г. Бишкек, ул. Киевская, 95, БЦ «Демо», 4 этаж",
  office: { lat: 42.8765, lng: 74.6046 },
  schedule: [
    { days: "Пн–Пт", hours: "09:00–19:00" },
    { days: "Сб", hours: "10:00–16:00" },
    { days: "Вс", hours: "по предварительной записи" },
  ],
} as const;

export const USD_KGS_RATE = Number(process.env.NEXT_PUBLIC_USD_KGS_RATE || "87.3");

export const whatsappLink = (text?: string) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const instagramLink = `https://instagram.com/${SITE.instagram}`;

export type PropertyType = "apartment" | "house" | "newbuild" | "commercial" | "land";

/** Тип недвижимости: значение в БД, человекопонятный адрес и подписи */
export const PROPERTY_TYPES: { value: PropertyType; slug: string; label: string; plural: string }[] = [
  { value: "apartment", slug: "kvartiry", label: "Квартира", plural: "Квартиры" },
  { value: "house", slug: "doma", label: "Частный дом", plural: "Частные дома" },
  { value: "newbuild", slug: "novostroyki", label: "Новостройка", plural: "Новостройки" },
  { value: "commercial", slug: "kommercheskaya", label: "Коммерческая", plural: "Коммерческая недвижимость" },
  { value: "land", slug: "uchastki", label: "Земельный участок", plural: "Земельные участки" },
];

export const typeBySlug = (slug?: string) => PROPERTY_TYPES.find((t) => t.slug === slug);
export const typeByValue = (value?: string) => PROPERTY_TYPES.find((t) => t.value === value);

export const DISTRICTS = [
  "Золотой квадрат",
  "Октябрьский район",
  "Первомайский район",
  "Ленинский район",
  "Свердловский район",
  "Асанбай",
  "Джал",
  "Восток-5",
  "Кок-Жар",
  "Арча-Бешик",
  "Тунгуч",
  "Пригород (Ала-Арча)",
] as const;

export const NAV = [
  { href: "/katalog", label: "Каталог" },
  { href: "/katalog/novostroyki", label: "Новостройки" },
  { href: "/#uslugi", label: "Услуги" },
  { href: "/ipoteka", label: "Ипотека" },
  { href: "/prodat", label: "Продать" },
  { href: "/kontakty", label: "Контакты" },
];
