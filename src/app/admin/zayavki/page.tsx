import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { LEAD_KIND_LABELS, type LeadKind } from "@/lib/validation";
import { deleteLeadAction, updateLeadStatusAction } from "../actions";
import { DeleteButton } from "../DeleteButton";

const STATUSES = { new: "Новая", in_progress: "В работе", done: "Завершена" } as const;

export default async function LeadsPage() {
  await requireAdmin();
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" }, include: { property: { select: { title: true, slug: true } } }, take: 500 });

  return (
    <div>
      <h1 className="font-serif text-4xl">Заявки с сайта</h1>
      <p className="mt-1 text-graphite-500">Всего: {leads.length}</p>
      {leads.length === 0 ? (
        <div className="card mt-6 text-center text-graphite-600">Заявок пока нет. Они появятся здесь, когда посетители заполнят формы на сайте.</div>
      ) : (
        <div className="mt-6 space-y-4">
          {leads.map((l) => {
            const details = l.details ? (JSON.parse(l.details) as Record<string, string>) : {};
            return (
              <article key={l.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-graphite-900 px-2.5 py-1 font-semibold text-milk-50">{LEAD_KIND_LABELS[l.kind as LeadKind] ?? l.kind}</span>
                      <span className="text-graphite-500">{formatDate(l.createdAt)}</span>
                    </div>
                    <h2 className="mt-2 text-lg font-semibold">{l.name}</h2>
                    <p className="text-sm">
                      <a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`} className="text-gold-700 underline">{l.phone}</a>
                      {l.email && <> · <a href={`mailto:${l.email}`} className="text-gold-700 underline">{l.email}</a></>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <form action={updateLeadStatusAction} className="flex gap-2">
                      <input type="hidden" name="id" value={l.id} />
                      <select name="status" defaultValue={l.status} className="admin-input !w-auto">
                        {Object.entries(STATUSES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                      </select>
                      <button className="btn-outline !px-4 !py-2 text-xs">Сохранить</button>
                    </form>
                    <DeleteButton action={deleteLeadAction} id={l.id} confirmText="Удалить заявку? Это действие нельзя отменить." />
                  </div>
                </div>
                {(l.property || Object.keys(details).length > 0 || l.message) && (
                  <div className="mt-4 space-y-2 border-t border-graphite-900/5 pt-4 text-sm">
                    {l.property && <p><span className="text-graphite-500">Объект:</span> <Link href={`/obekty/${l.property.slug}`} target="_blank" className="font-medium underline">{l.property.title}</Link></p>}
                    {Object.entries(details).map(([k, v]) => <p key={k}><span className="text-graphite-500">{k}:</span> {v}</p>)}
                    {l.message && <p className="whitespace-pre-line"><span className="text-graphite-500">Сообщение:</span> {l.message}</p>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
