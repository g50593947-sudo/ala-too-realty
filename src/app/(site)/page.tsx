import { prisma } from "@/lib/prisma";
import { getByType, getFeatured, type PropertyView } from "@/lib/properties";
import { FAQ } from "@/lib/content";
import { HomeView } from "@/components/HomeView";

// Всегда читаем настоящую базу: при сборке есть только демо-данные
export const dynamic = "force-dynamic";

/** Карточкам не нужны полные описания, лишнее в браузер не отправляем */
const forCard = (p: PropertyView): PropertyView => ({ ...p, description: "", features: [], agent: null });

export default async function HomePage() {
  const [featured, newbuilds, agents, counts, districts] = await Promise.all([
    getFeatured(6),
    getByType("newbuild", 3),
    prisma.agent.findMany({ orderBy: { id: "asc" } }),
    prisma.property.groupBy({ by: ["type"], where: { status: "active" }, _count: true }),
    prisma.property.groupBy({ by: ["district"], where: { status: "active" }, _count: true, orderBy: { district: "asc" } }),
  ]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <HomeView
        featured={featured.map(forCard)}
        newbuilds={newbuilds.map(forCard)}
        agents={agents.map((a) => ({ ...a, phone: "", whatsapp: "", email: "" }))}
        counts={Object.fromEntries(counts.map((c) => [c.type, c._count]))}
        districts={districts.map((d) => ({ district: d.district, count: d._count }))}
      />
    </>
  );
}
