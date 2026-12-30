import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getRates } from "@/lib/rates";
import { PropertyForm } from "../PropertyForm";

export default async function NewPropertyPage() {
  await requireAdmin();
  const agents = await prisma.agent.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="max-w-5xl">
      <h1 className="mb-6 font-serif text-4xl font-medium md:text-5xl">Новый объект</h1>
      <PropertyForm agents={agents} rate={(await getRates()).values.USD} />
    </div>
  );
}
