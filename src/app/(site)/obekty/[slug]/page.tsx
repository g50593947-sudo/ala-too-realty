import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { forCard, getBySlug, getSimilar } from "@/lib/properties";
import { SITE, isRent } from "@/lib/site";
import { formatNumber, objectPrice } from "@/lib/format";
import { PropertyPageView } from "@/components/PropertyPageView";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getBySlug((await params).slug);
  if (!p) return { title: "Объект не найден" };
  const desc = `${p.title}. ${p.district}, ${formatNumber(p.area, 1)} м², ${objectPrice(p, p.priceKgs ? "KGS" : "USD")}. ${p.description.slice(0, 120)}…`;
  return {
    title: p.title,
    description: desc,
    alternates: { canonical: `/obekty/${p.slug}` },
    openGraph: { title: p.title, description: desc, images: p.images.slice(0, 1) },
  };
}

export default async function PropertyPage({ params }: Props) {
  const p = await getBySlug((await params).slug);
  if (!p) notFound();
  const similar = await getSimilar(p, 3);
  const rent = isRent(p.type);
  // Личные контакты риелтора на странице не показываем, поэтому и в браузер не отправляем
  const agent = p.agent && { ...p.agent, phone: "", whatsapp: "", email: "" };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: p.description,
    url: `${SITE.url}/obekty/${p.slug}`,
    image: p.images,
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: p.priceKgs ?? p.priceUsd,
        priceCurrency: p.priceKgs ? "KGS" : "USD",
        ...(rent && { unitCode: p.type === "daily" ? "DAY" : "MON" }),
      },
    },
    address: { "@type": "PostalAddress", streetAddress: p.address, addressLocality: "Бишкек", addressCountry: "KG" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PropertyPageView p={{ ...p, agent }} similar={similar.map(forCard)} />
    </>
  );
}
