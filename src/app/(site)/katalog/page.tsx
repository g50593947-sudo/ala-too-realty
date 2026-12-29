import type { Metadata } from "next";
import { CatalogView } from "@/components/CatalogView";
import type { CatalogParams } from "@/lib/properties";
import { typeBySlug } from "@/lib/site";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const pick = (sp: Record<string, string | string[] | undefined>): CatalogParams => {
  const g = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const many = (k: string) => {
    const v = [sp[k] ?? []].flat().filter(Boolean);
    return v.length ? v : undefined;
  };
  return {
    q: g("q"), tip: g("tip"), rayon: many("rayon"), komnaty: many("komnaty"), etazh: many("etazh"), klass: many("klass"),
    seriya: many("seriya"), remont: many("remont"), mebel: many("mebel"), valyuta: g("valyuta"), nePervyy: g("nePervyy"), nePosledniy: g("nePosledniy"),
    etazheyOt: g("etazheyOt"), etazheyDo: g("etazheyDo"), cenaOt: g("cenaOt"), cenaDo: g("cenaDo"),
    ploshchadOt: g("ploshchadOt"), ploshchadDo: g("ploshchadDo"), sort: g("sort"),
  };
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = typeBySlug(pick(await searchParams).tip);
  return {
    title: t ? `${t.plural} в Бишкеке` : "Каталог недвижимости в Бишкеке",
    description: "Продажа и аренда квартир и домов, посуточная аренда, новостройки, коммерческая недвижимость и участки в Бишкеке. Фильтры по цене, району, комнатам, этажу, ремонту и мебели.",
    alternates: { canonical: t ? `/katalog/${t.slug}` : "/katalog" },
  };
}

export default async function CatalogPage({ searchParams }: Props) {
  return <CatalogView params={pick(await searchParams)} />;
}

