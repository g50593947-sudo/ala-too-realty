import "server-only";
import type { Prisma, Property, Agent } from "@prisma/client";
import { prisma } from "./prisma";
import { typeBySlug } from "./site";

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
  rayon?: string;
  komnaty?: string;
  cenaOt?: string;
  cenaDo?: string;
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
  if (params.rayon) where.district = params.rayon;

  if (params.komnaty) {
    const r = Number(params.komnaty);
    if (r >= 4) where.rooms = { gte: 4 };
    else if (r > 0) where.rooms = r;
  }

  const priceFrom = num(params.cenaOt);
  const priceTo = num(params.cenaDo);
  if (priceFrom !== undefined || priceTo !== undefined) where.priceUsd = { gte: priceFrom, lte: priceTo };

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

  // Полнотекстовый поиск выполняем в приложении: SQLite не умеет регистронезависимо сравнивать кириллицу
  const q = params.q?.trim().toLowerCase();
  if (q) {
    const words = q.split(/\s+/).filter(Boolean);
    items = items.filter((p) => {
      const hay = [p.title, p.district, p.address, p.description, p.complex ?? "", ...p.features].join(" ").toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }
  return items;
}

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
  const items = await prisma.property.findMany({
    where: { status: "active", id: { not: p.id }, OR: [{ type: p.type }, { district: p.district }] },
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
