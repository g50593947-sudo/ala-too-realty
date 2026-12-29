import type { Metadata } from "next";
import Image from "next/image";
import { LeadForm } from "@/components/LeadForm";
import { IMG } from "@/lib/images";
import { DISTRICTS, PROPERTY_TYPES } from "@/lib/site";
import { FURNITURE, REPAIRS, ROOM_OPTIONS, SERIES } from "@/lib/options";

export const metadata: Metadata = {
  title: "Продать или сдать недвижимость в Бишкеке",
  description: "Продайте или сдайте квартиру, дом или участок в Бишкеке с агентством «City Center»: бесплатная оценка, профессиональная съёмка, юридическое сопровождение.",
  alternates: { canonical: "/prodat" },
};

const benefits = [
  ["Бесплатная оценка", "Анализируем цены похожих объектов и реальные сделки в вашем районе."],
  ["Съёмка и реклама", "Профессиональные фото и видео, размещение на ведущих площадках и в нашей базе покупателей."],
  ["Безопасная сделка", "Проверяем покупателя, готовим договор и контролируем расчёты."],
];

export default function SellPage() {
  return (
    <div className="pb-24 pt-[112px]">
      <div className="stagger container grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="eyebrow">Собственникам</p>
          <h1 className="mt-3 font-serif text-5xl font-medium leading-tight md:text-6xl">Продать или сдать недвижимость</h1>
          <p className="mt-5 text-lg leading-relaxed text-graphite-600">Расскажите об объекте — в течение рабочего дня риелтор свяжется с вами, назовёт рыночную цену и предложит план.</p>
          <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-3xl">
            <Image src={IMG.keys} alt="Передача ключей от квартиры" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
          </div>
          <ul className="mt-8 space-y-5">
            {benefits.map(([t, d]) => (
              <li key={t} className="flex gap-4">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />
                <span><strong className="block">{t}</strong><span className="text-graphite-600">{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-card md:p-10 lg:self-start">
          <h2 className="font-serif text-3xl">Заявка собственника</h2>
          <div className="mt-6">
            <LeadForm
              kind="sell"
              showEmail
              submitLabel="Получить оценку"
              messageLabel="Описание объекта"
              messagePlaceholder="Состояние, ремонт, документы, особенности"
              extra={[
                { name: "deal", label: "Что хотите сделать", type: "select", options: ["Продать", "Сдать на месяц и дольше", "Сдать посуточно"], required: true },
                { name: "type", label: "Тип недвижимости", type: "select", options: PROPERTY_TYPES.filter((t) => t.deal === "sale").map((t) => t.label), required: true },
                { name: "district", label: "Район", type: "select", options: [...DISTRICTS] , required: true },
                { name: "address", label: "Адрес", placeholder: "Улица, дом или микрорайон" },
                { name: "rooms", label: "Количество комнат", type: "select", options: ROOM_OPTIONS.map((r) => r.label) },
                { name: "floor", label: "Этаж", placeholder: "Например, 5 из 9" },
                { name: "series", label: "Серия дома", type: "select", options: [...SERIES] },
                { name: "condition", label: "Ремонт", type: "select", options: [...REPAIRS] },
                { name: "furniture", label: "Мебель", type: "select", options: [...FURNITURE] },
                { name: "area", label: "Площадь, м²", type: "number", required: true },
                { name: "price", label: "Желаемая цена", placeholder: "$90 000 или 35 000 сом в месяц" },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
