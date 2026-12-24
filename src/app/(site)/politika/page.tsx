import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Политика конфиденциальности", alternates: { canonical: "/politika" } };

export default function PolicyPage() {
  return (
    <div className="pb-24 pt-[112px]">
      <article className="container max-w-3xl space-y-5 leading-relaxed text-graphite-700">
        <h1 className="font-serif text-5xl font-medium text-graphite-950">Политика конфиденциальности</h1>
        <p className="text-sm text-graphite-500">Шаблон политики для демонстрационного сайта. Перед запуском согласуйте текст с юристом.</p>
        <h2 className="pt-4 font-serif text-2xl text-graphite-950">1. Какие данные мы собираем</h2>
        <p>Имя, номер телефона, адрес электронной почты и сведения об объекте недвижимости, которые вы указываете в формах на сайте.</p>
        <h2 className="pt-4 font-serif text-2xl text-graphite-950">2. Зачем мы их используем</h2>
        <p>Только для связи с вами по заявке: консультации, подбора, записи на просмотр или продажи недвижимости. Мы не передаём данные третьим лицам без вашего согласия, за исключением случаев, предусмотренных законодательством Кыргызской Республики.</p>
        <h2 className="pt-4 font-serif text-2xl text-graphite-950">3. Хранение данных</h2>
        <p>Заявки хранятся в защищённой базе данных агентства и доступны только сотрудникам. Список избранных объектов хранится в вашем браузере и не передаётся на сервер.</p>
        <h2 className="pt-4 font-serif text-2xl text-graphite-950">4. Ваши права</h2>
        <p>Вы можете запросить изменение или удаление своих данных, написав на <a className="text-gold-700 underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      </article>
    </div>
  );
}
