import type { Metadata } from "next";
import { LeadForm } from "@/components/LeadForm";
import { DISTRICTS, PROPERTY_TYPES } from "@/lib/site";
import { FURNITURE, REPAIRS, ROOM_OPTIONS, SERIES } from "@/lib/options";

export const metadata: Metadata = {
  title: "Подобрать недвижимость",
  description: "Оставьте заявку на покупку или аренду квартиры, дома или коммерческой недвижимости в Бишкеке. Риелтор подберёт варианты под ваш бюджет.",
  alternates: { canonical: "/podbor" },
};

export default function PickPage() {
  return (
    <div className="pb-24 pt-[112px]">
      <div className="stagger container max-w-4xl">
        <p className="eyebrow">Индивидуальный подбор</p>
        <h1 className="mt-3 font-serif text-5xl font-medium leading-tight md:text-6xl">Подобрать недвижимость</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-graphite-600">
          Опишите, что ищете. Мы подберём варианты из каталога и закрытой базы собственников, а затем организуем просмотры в удобное для вас время.
        </p>
        <div className="mt-10 rounded-3xl bg-white p-6 shadow-card md:p-10">
          <LeadForm
            kind="pick"
            showEmail
            submitLabel="Подобрать варианты"
            messageLabel="Пожелания"
            messagePlaceholder="Например: рядом со школой, не первый этаж, с парковкой"
            extra={[
              { name: "type", label: "Что ищете", type: "select", options: PROPERTY_TYPES.map((t) => t.plural), required: true },
              { name: "district", label: "Предпочтительный район", type: "select", options: ["Любой", ...DISTRICTS] },
              { name: "budget", label: "Бюджет до", placeholder: "$90 000 или 35 000 сом в месяц", required: true },
              { name: "rooms", label: "Комнат", type: "select", options: [...ROOM_OPTIONS.map((r) => r.label), "Не важно"] },
              { name: "series", label: "Серия дома", type: "select", options: ["Не важно", ...SERIES] },
              { name: "condition", label: "Ремонт", type: "select", options: ["Не важно", ...REPAIRS] },
              { name: "furniture", label: "Мебель", type: "select", options: ["Не важно", ...FURNITURE] },
              { name: "purpose", label: "Цель покупки", type: "select", options: ["Для жизни", "Инвестиции", "Под аренду", "Для бизнеса"] },
              { name: "payment", label: "Способ оплаты", type: "select", options: ["Наличные", "Ипотека", "Рассрочка", "Обмен"] },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
