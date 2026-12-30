import "server-only";
import type { Prisma, Property, Agent } from "@prisma/client";
import { prisma } from "./prisma";
import { getRates } from "./rates";
import { PROPERTY_TYPES, typeBySlug, typeByValue } from "./site";
import { translit } from "./translit";
import { TOP_FLOOR, type Facets } from "./options";

export type PropertyView = Omit<Property, "features" | "images"> & {
  features: string[];
  images: string[];
  agent?: Agent | null;
};

const parseList = (raw: string): string[] => {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

export function toView<T extends Property & { agent?: Agent | null }>(p: T): PropertyView {
  return { ...p, features: parseList(p.features), images: parseList(p.images) };
}

export type CatalogParams = {
  q?: string;
  tip?: string;
  /** В этих фильтрах можно выбрать несколько вариантов */
  rayon?: string[];
  komnaty?: string[];
  etazh?: string[];
  klass?: string[];
  seriya?: string[];
  remont?: string[];
  mebel?: string[];
  nePervyy?: string;
  nePosledniy?: string;
  etazheyOt?: string;
  etazheyDo?: string;
  cenaOt?: string;
  cenaDo?: string;
  /** Валюта цены в фильтре: usd (по умолчанию) или kgs */
  valyuta?: string;
  ploshchadOt?: string;
  ploshchadDo?: string;
  sort?: string;
};

const num = (v?: string) => {
  if (!v) return undefined;
  const n = Number(String(v).replace(/\s/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export async function searchProperties(params: CatalogParams) {
  const where: Prisma.PropertyWhereInput = { status: "active" };
  const type = typeBySlug(params.tip);
  if (type) where.type = type.value;
  if (params.rayon?.length) where.district = { in: params.rayon };
  if (params.klass?.length) where.housingClass = { in: params.klass };
  if (params.seriya?.length) where.series = { in: params.seriya };
  if (params.remont?.length) where.condition = { in: params.remont };

  if (params.mebel?.length) where.furniture = { in: params.mebel };

  const and: Prisma.PropertyWhereInput[] = [];
  const rooms = (params.komnaty ?? []).map(Number).filter((n) => Number.isInteger(n) && n >= 0);
  if (rooms.length) and.push({ OR: rooms.map((r) => ({ rooms: r >= 6 ? { gte: 6 } : r })) });
  if (params.etazh?.length) {
    and.push({
      OR: params.etazh.map((v) => {
        const n = Number(v);
        return Number.isInteger(n) ? { floor: n >= TOP_FLOOR ? { gte: TOP_FLOOR } : n } : { floorType: v };
      }),
    });
  }
  if (and.length) where.AND = and;

  const floorsFrom = num(params.etazheyOt);
  const floorsTo = num(params.etazheyDo);
  if (floorsFrom !== undefined || floorsTo !== undefined) where.floorsTotal = { gte: floorsFrom, lte: floorsTo };

  const priceFrom = num(params.cenaOt);
  const priceTo = num(params.cenaDo);
  const inKgs = params.valyuta === "kgs";
  if (!inKgs && (priceFrom !== undefined || priceTo !== undefined)) where.priceUsd = { gte: priceFrom, lte: priceTo };

  const areaFrom = num(params.ploshchadOt);
  const areaTo = num(params.ploshchadDo);
  if (areaFrom !== undefined || areaTo !== undefined) where.area = { gte: areaFrom, lte: areaTo };

  const orderBy: Prisma.PropertyOrderByWithRelationInput =
    params.sort === "price_asc"
      ? { priceUsd: "asc" }
      : params.sort === "price_desc"
        ? { priceUsd: "desc" }
        : params.sort === "area_desc"
          ? { area: "desc" }
          : { createdAt: "desc" };

  let items = (await prisma.property.findMany({ where, orderBy })).map(toView);

  if (inKgs) {
    const rate = (await getRates()).values.USD;
    items = items.filter((p) => {
      const kgs = p.priceKgs ?? p.priceUsd * rate;
      return kgs >= (priceFrom ?? 0) && kgs <= (priceTo ?? Infinity);
    });
  }

  const top = (p: PropertyView) => p.floorType === "Пентхаус" || p.floorType === "Мансарда";
  if (params.nePervyy) items = items.filter((p) => p.floorType !== "Цокольный" && (top(p) || (p.floor ?? 0) > 1));
  if (params.nePosledniy) items = items.filter((p) => !top(p) && p.floor !== null && p.floorsTotal !== null && p.floor < p.floorsTotal);

  // Полнотекстовый поиск выполняем в приложении: SQLite не умеет регистронезависимо сравнивать кириллицу
  const q = params.q?.trim().toLowerCase();
  if (q) {
    const words = q.split(/\s+/).filter(Boolean);
    items = items.filter((p) => {
      const text = [p.title, p.district, p.address, p.description, p.complex ?? "", p.series ?? "", p.condition ?? "", p.housingClass ?? "", p.furniture ?? "", typeByValue(p.type)?.plural ?? "", typeByValue(p.type)?.label ?? "", ...p.features].join(" ");
      // Посетитель может искать латиницей: «Ala-Too», «Kievskaya»
      const hay = `${text} ${translit(text)}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }
  return items;
}

/** Количество активных объектов по каждому варианту фильтра (с учётом выбранного типа) */
export async function getFacets(tip?: string): Promise<Facets> {
  const rows = await prisma.property.findMany({
    where: { status: "active", type: typeBySlug(tip)?.value },
    select: { district: true, rooms: true, floor: true, floorType: true, housingClass: true, series: true, condition: true, furniture: true },
  });
  const f: Facets = { rayon: {}, komnaty: {}, etazh: {}, klass: {}, seriya: {}, remont: {}, mebel: {} };
  const add = (k: keyof Facets, v: string | number | null) => {
    if (v !== null) f[k][v] = (f[k][v] ?? 0) + 1;
  };
  for (const r of rows) {
    add("rayon", r.district);
    add("komnaty", r.rooms === null ? null : Math.min(r.rooms, 6));
    add("etazh", r.floor === null ? null : Math.min(r.floor, TOP_FLOOR));
    add("etazh", r.floorType);
    add("klass", r.housingClass);
    add("seriya", r.series);
    add("remont", r.condition);
    add("mebel", r.furniture);
  }
  return f;
}

/** Карточкам не нужны полные описания, лишнее в браузер не отправляем */
export const forCard = (p: PropertyView): PropertyView => ({ ...p, description: "", features: [], agent: null });

export async function getFeatured(limit = 6) {
  const items = await prisma.property.findMany({
    where: { status: "active", featured: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return items.map(toView);
}

export async function getByType(type: string, limit = 3) {
  const items = await prisma.property.findMany({
    where: { status: "active", type },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return items.map(toView);
}

export async function getBySlug(slug: string) {
  const p = await prisma.property.findUnique({ where: { slug }, include: { agent: true } });
  return p && p.status !== "hidden" ? toView(p) : null;
}

export async function getSimilar(p: PropertyView, limit = 3) {
  // К аренде предлагаем аренду, к продаже — продажу
  const info = typeByValue(p.type);
  const types = PROPERTY_TYPES.filter((t) => t.deal === info?.deal && t.unit === info?.unit).map((t) => t.value);
  const items = await prisma.property.findMany({
    where: { status: "active", id: { not: p.id }, type: { in: types }, OR: [{ type: p.type }, { district: p.district }] },
    take: 20,
  });
  return items
    .map(toView)
    .sort((a, b) => {
      const score = (x: PropertyView) =>
        (x.type === p.type ? 0 : 2) + (x.district === p.district ? 0 : 1) + Math.abs(x.priceUsd - p.priceUsd) / Math.max(p.priceUsd, 1);
      return score(a) - score(b);
    })
    .slice(0, limit);
}
