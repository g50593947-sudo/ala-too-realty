import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { toView } from "@/lib/properties";
import { propertyCode, typeByValue } from "@/lib/site";
import { objectPrice } from "@/lib/format";
import { DeleteButton } from "./DeleteButton";
import { deletePropertyAction } from "./actions";

const STATUS: Record<string, string> = { active: "Опубликован", hidden: "Скрыт", sold: "Продан / сдан" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [items, newLeads] = await Promise.all([
    prisma.property.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.lead.count({ where: { status: "new" } }),
  ]);
  const list = items.map(toView);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">Объекты недвижимости</h1>
          <p className="mt-1 text-graphite-500">Всего: {list.length} · Новых заявок: <Link href="/admin/zayavki" className="font-semibold text-gold-700 underline">{newLeads}</Link></p>
        </div>
        <Link href="/admin/obekty/novyy" className="btn-gold">+ Добавить объект</Link>
      </div>

      {sp.saved && <p role="status" className="mt-6 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">Объект сохранён.</p>}
      {sp.deleted && <p role="status" className="mt-6 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">Объект удалён.</p>}

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-graphite-900/10 text-xs uppercase tracking-wider text-graphite-500">
            <tr>
              <th className="p-4">Объект</th>
              <th className="p-4">Тип</th>
              <th className="p-4">Район</th>
              <th className="p-4">Цена</th>
              <th className="p-4">Статус</th>
              <th className="p-4 text-right">Действия</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-b border-graphite-900/5 last:border-0">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-milk-200">
                      {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="64px" className="object-cover" />}
                    </div>
                    <div>
                      <Link href={`/obekty/${p.slug}`} target="_blank" className="font-semibold hover:text-gold-700">{p.title}</Link>
                      <div className="text-xs text-graphite-500">
                        {propertyCode(p.id)} {p.featured && "· ★ Популярный"} {p.isDemo && "· Демо"}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-4">{typeByValue(p.type)?.label}</td>
                <td className="p-4">{p.district}</td>
                <td className="p-4 font-semibold">{objectPrice(p, p.priceKgs ? "KGS" : "USD")}</td>
                <td className="p-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.status === "active" ? "bg-green-50 text-green-800" : p.status === "sold" ? "bg-gold-300/40 text-gold-700" : "bg-graphite-900/5 text-graphite-600"}`}>{STATUS[p.status]}</span>
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    <Link href={`/admin/obekty/${p.id}`} className="btn-outline !px-4 !py-2 text-xs">Изменить</Link>
                    <DeleteButton action={deletePropertyAction} id={p.id} confirmText={`Удалить объект «${p.title}»? Это действие нельзя отменить.`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
