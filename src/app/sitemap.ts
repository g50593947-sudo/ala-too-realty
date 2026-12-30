import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { PROPERTY_TYPES, SITE } from "@/lib/site";

// Не собирать заранее: при сборке в Docker база демонстрационная
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = await prisma.property.findMany({ where: { status: { not: "hidden" } }, select: { slug: true, updatedAt: true } });
  const pages = ["", "/katalog", "/karta", "/ipoteka", "/prodat", "/podbor", "/kontakty", "/politika"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...PROPERTY_TYPES.map((t) => ({ url: `${SITE.url}/katalog/${t.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...items.map((i) => ({ url: `${SITE.url}/obekty/${i.slug}`, lastModified: i.updatedAt, priority: 0.6 })),
  ];
}
