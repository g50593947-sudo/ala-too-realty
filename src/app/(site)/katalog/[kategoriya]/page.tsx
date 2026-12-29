import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/CatalogView";
import { PROPERTY_TYPES, typeBySlug } from "@/lib/site";

type Props = { params: Promise<{ kategoriya: string }> };

export function generateStaticParams() {
  return PROPERTY_TYPES.map((t) => ({ kategoriya: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = typeBySlug((await params).kategoriya);
  if (!t) return {};
  return {
    title: t.deal === "rent" ? `${t.plural} в Бишкеке` : `${t.plural} в Бишкеке — купить`,
    description: `${t.plural} в Бишкеке: актуальные предложения с фото, ценами в долларах и сомах, ${t.deal === "rent" ? "фильтрами по району, комнатам и мебели" : "юридической проверкой и сопровождением сделки"}.`,
    alternates: { canonical: `/katalog/${t.slug}` },
  };
}

export const revalidate = 60;

export default async function CategoryPage({ params }: Props) {
  const t = typeBySlug((await params).kategoriya);
  if (!t) notFound();
  return <CatalogView params={{ tip: t.slug }} />;
}
