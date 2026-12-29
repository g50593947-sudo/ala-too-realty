/**
 * Основные настройки сайта.
 * Телефон, WhatsApp, Instagram, адрес и график — настоящие. E-mail — пока пример, замените его.
 */
export const SITE = {
  name: "City Center",
  shortName: "City Center",
  tagline: "Агентство недвижимости в Бишкеке",
  description:
    "Агентство недвижимости «City Center» в Бишкеке: продажа квартир, частных домов, новостроек, коммерческой недвижимости и земельных участков. Юридическая проверка, ипотека, сопровождение сделки.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  phone: "+996 500 105 070",
  phoneHref: "tel:+996500105070",
  // Второй прямой номер: контакты, подвал и объявления из списка EXTRA_PHONES
  phone2: "+996 559 529 029",
  phone2Href: "tel:+996559529029",
  whatsapp: "996500105070",
  instagram: "uran_agent",
  email: "info@city-center.demo",
  address: "Бишкек, Октябрьский район, 9-й микрорайон, дом 1, 1 этаж",
  streetAddress: "9-й микрорайон, дом 1, 1 этаж",
  // Дом в 2ГИС: сюда ведут адрес и карта
  mapUrl: "https://2gis.kg/bishkek/geo/15763234351044901",
  // Центр 9-го микрорайона, а не точка офиса: на карте показываем район без метки
  office: { lat: 42.8355, lng: 74.6042 },
  schedule: [
    { days: "Пн–Пт", hours: "09:30–18:00" },
    { days: "Сб", hours: "10:00–15:00" },
    { days: "Вс", hours: "выходной" },
  ],
} as const;

export const USD_KGS_RATE = Number(process.env.NEXT_PUBLIC_USD_KGS_RATE || "87.5");

export const whatsappLink = (text?: string, number: string = SITE.whatsapp) =>
  `https://wa.me/${number.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Код объекта, который видит клиент и который подставляется в сообщение WhatsApp */
export const propertyCode = (id: number) => `CC-${String(id).padStart(4, "0")}`;

/** Дополнительные прямые номера отдельных объявлений: адрес объявления (slug) → номера */
const EXTRA_PHONES: Record<string, string[]> = {
  "3-komnatnaya-kvartira-kievskaya-gogolya-134-m2": [SITE.phone2],
};

/** Все номера для звонка и WhatsApp по объекту: общий номер агентства и дополнительные */
export const propertyPhones = (slug: string) =>
  [SITE.phone, ...(EXTRA_PHONES[slug] ?? [])].map((phone) => ({ phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` }));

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
  "Центр города",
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
