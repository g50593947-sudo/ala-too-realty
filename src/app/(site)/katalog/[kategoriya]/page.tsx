import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/CatalogView";
import { typeBySlug } from "@/lib/site";

type Props = { params: Promise<{ kategoriya: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = typeBySlug((await params).kategoriya);
  if (!t) return {};
  return {
    title: t.deal === "rent" ? `${t.plural} в Бишкеке` : `${t.plural} в Бишкеке — купить`,
    description: `${t.plural} в Бишкеке: актуальные предложения с фото, ценами в долларах и сомах, ${t.deal === "rent" ? "фильтрами по району, комнатам и мебели" : "юридической проверкой и сопровождением сделки"}.`,
    alternates: { canonical: `/katalog/${t.slug}` },
  };
}

// Всегда читаем настоящую базу: при сборке есть только демо-данные
export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: Props) {
  const t = typeBySlug((await params).kategoriya);
  if (!t) notFound();
  return <CatalogView params={{ tip: t.slug }} />;
}
