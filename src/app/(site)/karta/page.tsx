import type { Metadata } from "next";
import type { MapObject } from "@/components/map/CityMap";
import { MapView } from "@/components/map/MapView";
import { prisma } from "@/lib/prisma";
import { toView } from "@/lib/properties";

export const metadata: Metadata = {
  title: "Карта: генплан Бишкека и кадастр",
  description: "Генеральный план Бишкека до 2050 года и кадастровая карта: нажмите на любое место и узнайте, что там предусматривает генплан, код ЕНИ и границы участка.",
  alternates: { canonical: "/karta" },
};
// Не собирать заранее: при сборке в Docker база демонстрационная
export const dynamic = "force-dynamic";

export default async function MapPage() {
  const list = await prisma.property.findMany({ where: { status: "active" }, orderBy: { createdAt: "desc" } });
  const objects: MapObject[] = list.map(toView).map((p) => ({
    id: p.id, slug: p.slug, title: p.title, type: p.type, district: p.district, image: p.images[0] ?? null, lat: p.lat, lng: p.lng, priceUsd: p.priceUsd, priceKgs: p.priceKgs,
  }));
  return <MapView objects={objects} />;
}
