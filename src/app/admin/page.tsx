import Link from "next/link";
import { CountUp } from "@/components/CountUp";
import { ChatIcon, HomeIcon, KeyIcon, PlusIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { objectPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { toView } from "@/lib/properties";
import { isRent, propertyCode, typeByValue } from "@/lib/site";
import { PropertyList, type Row } from "./PropertyList";
import { Toast } from "./Toast";

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [items, newLeads] = await Promise.all([
    prisma.property.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.lead.count({ where: { status: "new" } }),
  ]);
  const rows = items.map(toView).map((p): Row => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    image: p.images[0],
    type: typeByValue(p.type)?.label ?? p.type,
    deal: isRent(p.type) ? "rent" : "sale",
    district: p.district,
    price: objectPrice(p, p.priceKgs ? "KGS" : "USD"),
    status: p.status,
    code: propertyCode(p.id),
    featured: p.featured,
    isDemo: p.isDemo,
  }));
  const active = rows.filter((r) => r.status === "active");
  const stats = [
    { label: "На сайте", value: active.length, icon: HomeIcon },
    { label: "В аренду", value: active.filter((r) => r.deal === "rent").length, icon: KeyIcon },
    { label: "Новые заявки", value: newLeads, icon: ChatIcon, href: "/admin/zayavki", hot: newLeads > 0 },
  ];
  const tile = "flex h-full flex-col justify-between gap-4 rounded-3xl p-4 shadow-card transition duration-500 sm:p-6";

  return (
    <div>
      {sp.saved && <Toast text="Объект сохранён" />}
      {sp.deleted && <Toast text="Объект удалён" />}
      <h1 className="font-serif text-4xl font-medium md:text-5xl">Объекты</h1>

      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href, hot }, i) => {
          const body = (
            <>
              <Icon className={`h-6 w-6 transition duration-500 group-hover:scale-125 ${hot ? "text-white" : "text-brand-500"}`} />
              <span>
                <span className="block text-3xl font-bold leading-none tracking-tight sm:text-4xl"><CountUp value={String(value)} time={900} /></span>
                <span className={`mt-1.5 block text-xs sm:text-sm ${hot ? "text-white/85" : "text-graphite-500"}`}>{label}</span>
              </span>
            </>
          );
          const cls = `${tile} group ${hot ? "bg-brand-500 text-white" : "bg-white"}`;
          return (
            <div key={label} className="animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              {href ? <Link href={href} className={`${cls} hover:-translate-y-1 hover:shadow-lift`}>{body}</Link> : <div className={cls}>{body}</div>}
            </div>
          );
        })}
        <div className="col-span-3 animate-fade-up [animation-delay:240ms] lg:col-span-1">
          <Link href="/admin/obekty/novyy" className={`${tile} group bg-graphite-950 text-white hover:-translate-y-1 hover:shadow-lift max-lg:!flex-row max-lg:items-center max-lg:!justify-start`}>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-500 text-white transition duration-500 group-hover:rotate-90"><PlusIcon className="h-6 w-6" /></span>
            <span className="text-lg font-semibold">Добавить объект</span>
          </Link>
        </div>
      </div>

      <PropertyList rows={rows} />
    </div>
  );
}
