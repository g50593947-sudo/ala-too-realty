import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { LEAD_KIND_LABELS, type LeadKind } from "@/lib/validation";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { whatsappLink } from "@/lib/site";
import { deleteLeadAction } from "../actions";
import { LeadStatus } from "./LeadStatus";
import { DeleteButton } from "../DeleteButton";

/** WhatsApp понимает только международный номер: 0555 123 456 → 996555123456 */
const intlPhone = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 && d.startsWith("0") ? `996${d.slice(1)}` : d.length === 9 ? `996${d}` : d;
};

export default async function LeadsPage() {
  await requireAdmin();
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" }, include: { property: { select: { title: true, slug: true } } }, take: 500 });

  return (
    <div>
      <h1 className="font-serif text-4xl font-medium md:text-5xl">Заявки с сайта</h1>
      <p className="mt-1 text-graphite-500">Всего: {leads.length} · Новых: {leads.filter((l) => l.status === "new").length}</p>
      {leads.length === 0 ? (
        <div className="card mt-6 text-center text-graphite-600">Заявок пока нет. Они появятся здесь, когда посетители заполнят формы на сайте.</div>
      ) : (
        <div className="mt-6 space-y-4">
          {leads.map((l, i) => {
            const details = l.details ? (JSON.parse(l.details) as Record<string, string>) : {};
            return (
              <article key={l.id} style={{ animationDelay: `${Math.min(i, 10) * 50}ms` }} className={`card animate-fade-up border-l-4 transition duration-300 hover:shadow-soft ${l.status === "new" ? "border-red-500" : l.status === "done" ? "border-green-600" : "border-brand-500"}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-graphite-900 px-2.5 py-1 font-semibold text-mist-50">{LEAD_KIND_LABELS[l.kind as LeadKind] ?? l.kind}</span>
                      <span className="text-graphite-500">{formatDate(l.createdAt)}</span>
                    </div>
                    <h2 className="mt-2 text-lg font-semibold">{l.name}</h2>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                      <a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`} className="btn-brand !px-4 !py-2 text-sm"><PhoneIcon className="h-4 w-4" />{l.phone}</a>
                      <a href={whatsappLink(`Здравствуйте, ${l.name}! Вы оставляли заявку на сайте City Center.`, intlPhone(l.phone))} target="_blank" rel="noopener noreferrer" className="btn-outline !px-4 !py-2 text-sm"><WhatsAppIcon className="h-5 w-5 text-[#1DA851]" />WhatsApp</a>
                      {l.email && <a href={`mailto:${l.email}`} className="text-brand-700 underline">{l.email}</a>}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <LeadStatus id={l.id} status={l.status} />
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
