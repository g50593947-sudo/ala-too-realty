import type { Metadata } from "next";
import { CatalogView } from "@/components/CatalogView";
import type { CatalogParams } from "@/lib/properties";
import { typeBySlug } from "@/lib/site";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const pick = (sp: Record<string, string | string[] | undefined>): CatalogParams => {
  const g = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  return {
    q: g("q"), tip: g("tip"), rayon: g("rayon"), komnaty: g("komnaty"), cenaOt: g("cenaOt"), cenaDo: g("cenaDo"),
    ploshchadOt: g("ploshchadOt"), ploshchadDo: g("ploshchadDo"), sort: g("sort"),
  };
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = typeBySlug(pick(await searchParams).tip);
  return {
    title: t ? `${t.plural} в Бишкеке` : "Каталог недвижимости в Бишкеке",
    description: "Квартиры, частные дома, новостройки, коммерческая недвижимость и земельные участки в Бишкеке. Фильтры по цене, району, площади и количеству комнат.",
    alternates: { canonical: t ? `/katalog/${t.slug}` : "/katalog" },
  };
}

export default async function CatalogPage({ searchParams }: Props) {
  return <CatalogView params={pick(await searchParams)} />;
}

