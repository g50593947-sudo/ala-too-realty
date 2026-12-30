import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { toView } from "@/lib/properties";
import { getRates } from "@/lib/rates";
import { PropertyForm } from "../PropertyForm";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [p, agents] = await Promise.all([prisma.property.findUnique({ where: { id } }), prisma.agent.findMany({ orderBy: { name: "asc" } })]);
  if (!p) notFound();
  return (
    <div className="max-w-5xl">
      <h1 className="mb-6 font-serif text-4xl font-medium md:text-5xl">Редактирование: {p.title}</h1>
      <PropertyForm property={toView(p)} agents={agents} rate={(await getRates()).values.USD} />
    </div>
  );
}
