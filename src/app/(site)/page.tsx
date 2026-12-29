import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getByType, getFeatured } from "@/lib/properties";
import { ADVANTAGES, FAQ, REVIEWS, SERVICES, WHY_US } from "@/lib/content";
import { IMG, u } from "@/lib/images";
import { plural } from "@/lib/format";
import { PROPERTY_TYPES } from "@/lib/site";
import { HeroSearch } from "@/components/HeroSearch";
import { PropertyCard } from "@/components/PropertyCard";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { MortgageCalculator } from "@/components/MortgageCalculator";
import { ContactSection } from "@/components/ContactSection";
import { AgentCard } from "@/components/AgentCard";
import { FaqList } from "@/components/FaqList";
import { ArrowIcon, ServiceIcon, StarIcon } from "@/components/icons";
import { Price } from "@/components/Price";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, newbuilds, agents, counts] = await Promise.all([
    getFeatured(6),
    getByType("newbuild", 3),
    prisma.agent.findMany({ orderBy: { id: "asc" } }),
    prisma.property.groupBy({ by: ["type"], where: { status: "active" }, _count: true }),
  ]);
  const countOf = (t: string) => counts.find((c) => c.type === t)?._count ?? 0;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Главный экран */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-graphite-950 pb-14 pt-32 text-white md:items-center md:pb-24">
        <Image src={IMG.hero} alt="Современный дом с панорамными окнами" fill priority sizes="100vw" className="-z-10 animate-slow-zoom object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-graphite-950/90 via-graphite-950/45 to-graphite-950/30" />
        <div className="container">
          <div className="max-w-3xl animate-fade-up">
            <p className="eyebrow !text-gold-300">Агентство недвижимости в Бишкеке</p>
            <h1 className="mt-5 font-serif text-[44px] font-medium leading-[1.02] tracking-tight sm:text-6xl lg:text-[84px]">
              Найдём место, которое вы назовёте <em className="font-medium not-italic text-gold-300">домом</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
              Продажа и аренда квартир и домов, новостройки и коммерческие объекты. Проверяем документы и сопровождаем сделку от первого просмотра до ключей.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/katalog" className="btn-gold">Смотреть каталог <ArrowIcon className="h-4 w-4" /></Link>
              <Link href="/podbor" className="btn-ghost-light">Подобрать под мои задачи</Link>
            </div>
          </div>
          <div className="mt-12 animate-fade-up [animation-delay:200ms] md:mt-16">
            <HeroSearch />
          </div>
        </div>
      </section>

      {/* Категории */}
      <section aria-label="Категории недвижимости" className="border-b border-graphite-900/5 bg-white py-10 md:py-14">
        <div className="container grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {PROPERTY_TYPES.map((t) => {
            const n = countOf(t.value);
            return (
              <Link key={t.slug} href={`/katalog/${t.slug}`} className="group flex flex-col overflow-hidden rounded-2xl bg-milk-100 transition hover:shadow-card">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl">
                  <Image src={u(t.photo, 700)} alt="" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-graphite-950/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
                    {n ? `${n} ${plural(n, ["объект", "объекта", "объектов"])}` : "Скоро"}
                  </span>
                </span>
                <span className="grid flex-1 place-items-center px-2 py-4 text-center font-semibold leading-snug transition group-hover:text-gold-700">{t.plural}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Популярные объекты */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Каталог" title="Популярные объекты" text="Избранные предложения, которые наши клиенты чаще всего просят показать." />
            <Link href="/katalog" className="btn-outline shrink-0">Весь каталог <ArrowIcon className="h-4 w-4" /></Link>
          </div>
          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 120}><PropertyCard p={p} /></Reveal>
            ))}
          </div>
          <p className="mt-8 text-sm text-graphite-500">Объявления с пометкой «Демо» — демонстрационные примеры для презентации сайта.</p>
        </div>
      </section>

      {/* Новостройки */}
      <section className="bg-graphite-950 py-20 text-milk-50 md:py-28">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <Reveal>
              <SectionHeading
                light
                eyebrow="Новостройки Бишкека"
                title="Квартиры в новых ЖК от надёжных застройщиков"
                text="Проверяем разрешительную документацию, темпы строительства и репутацию застройщика. Помогаем получить рассрочку без переплат и скидку при полной оплате."
              />
              <ul className="mt-8 grid gap-3 text-milk-100/80 sm:grid-cols-2">
                {["Рассрочка до 24 месяцев", "Проверка разрешений на строительство", "Подбор планировки и этажа", "Контроль сдачи и приёмки"].map((x) => (
                  <li key={x} className="flex items-center gap-3"><span className="h-1.5 w-1.5 rounded-full bg-gold-400" />{x}</li>
                ))}
              </ul>
              <Link href="/katalog/novostroyki" className="btn-gold mt-10">Все новостройки <ArrowIcon className="h-4 w-4" /></Link>
            </Reveal>
            <Reveal delay={150}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                <Image src={IMG.city} alt="Современный жилой комплекс" fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
              </div>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {newbuilds.map((p, i) => (
              <Reveal key={p.id} delay={i * 120}>
                <Link href={`/obekty/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-gold-500/50">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image src={p.images[0]} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    {p.isDemo && <span className="absolute left-3 top-3 rounded-full bg-graphite-950/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider">Демо</span>}
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-gold-400">{p.complex}</p>
                    <h3 className="mt-1 font-semibold">{p.title}</h3>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <Price p={p} className="font-serif text-2xl text-milk-50" secondaryClassName="!text-milk-100/50" />
                      <span className="text-right text-sm text-milk-100/60">Сдача:<br />{p.completion}</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Услуги */}
      <section id="uslugi" className="py-20 md:py-28">
        <div className="container">
          <SectionHeading center eyebrow="Услуги" title="Всё для спокойной сделки" text="Берём на себя каждый этап — от поиска объекта до регистрации права собственности." />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <Reveal key={s.title} delay={(i % 3) * 100}>
                <div className="group h-full rounded-2xl border border-graphite-900/5 bg-white p-8 transition duration-500 hover:-translate-y-1 hover:shadow-soft">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-milk-100 text-gold-600 transition group-hover:bg-gold-500 group-hover:text-graphite-950">
                    <ServiceIcon name={s.icon} className="h-7 w-7" />
                  </div>
                  <h3 className="mt-6 font-serif text-2xl font-semibold">{s.title}</h3>
                  <p className="mt-3 leading-relaxed text-graphite-600">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Link href="/podbor" className="btn-dark">Подобрать недвижимость</Link>
            <Link href="/prodat" className="btn-outline">Продать свою недвижимость</Link>
          </div>
        </div>
      </section>

      {/* Преимущества */}
      <section id="preimushchestva" className="relative isolate overflow-hidden py-20 md:py-28">
        <Image src={IMG.mountains} alt="Горный хребет" fill sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-graphite-950/80" />
        <div className="container text-milk-50">
          <div className="grid gap-14 lg:grid-cols-2">
            <SectionHeading light eyebrow="Почему мы" title="Работаем так, как хотели бы, чтобы работали с нами" />
            <div className="grid grid-cols-2 gap-8">
              {ADVANTAGES.map((a) => (
                <div key={a.label} className="border-l border-gold-500/50 pl-5">
                  <p className="font-serif text-4xl font-medium text-gold-300 md:text-5xl">{a.value}</p>
                  <p className="mt-2 text-sm text-milk-100/70">{a.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((w, i) => (
              <Reveal key={w.title} delay={i * 100}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                  <span className="font-serif text-lg text-gold-400">0{i + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-milk-100/70">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-xs text-milk-100/40">Показатели приведены для демонстрации и заменяются реальными данными агентства.</p>
        </div>
      </section>

      {/* Команда */}
      <section id="komanda" className="py-20 md:py-28">
        <div className="container">
          <SectionHeading eyebrow="Команда" title="Риелторы, которые знают Бишкек" text="Каждый клиент работает с персональным специалистом. Выберите риелтора и напишите ему напрямую." />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {agents.map((a, i) => (
              <Reveal key={a.id} delay={i * 100}><AgentCard agent={a} /></Reveal>
            ))}
          </div>
          <p className="mt-6 text-sm text-graphite-500">Имена и фото риелторов — демонстрационные. Звонки и сообщения поступают на общий номер агентства.</p>
        </div>
      </section>

      {/* Отзывы */}
      <section id="otzyvy" className="bg-milk-100 py-20 md:py-28">
        <div className="container">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionHeading eyebrow="Отзывы" title="Что говорят клиенты" />
            <span className="inline-flex w-fit rounded-full border border-gold-600/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-700">Демонстрационные отзывы</span>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r, i) => (
              <Reveal key={r.name} delay={i * 120}>
                <figure className="flex h-full flex-col rounded-2xl bg-white p-8 shadow-card">
                  <div className="flex gap-1 text-gold-500" aria-label={`Оценка ${r.rating} из 5`}>
                    {Array.from({ length: r.rating }).map((_, k) => <StarIcon key={k} className="h-4 w-4" />)}
                  </div>
                  <blockquote className="mt-5 flex-1 font-serif text-xl leading-relaxed text-graphite-800">«{r.text}»</blockquote>
                  <figcaption className="mt-6 border-t border-graphite-900/5 pt-5">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-sm text-graphite-500">{r.deal}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Ипотека */}
      <section id="ipoteka" className="py-20 md:py-28">
        <div className="container">
          <SectionHeading eyebrow="Ипотечный калькулятор" title="Рассчитайте ежемесячный платёж" text="Подберите взнос, ставку и срок — расчёт обновляется мгновенно." />
          <div className="mt-12 rounded-3xl bg-white p-6 shadow-card md:p-10">
            <MortgageCalculator defaultPrice={90000} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="voprosy" className="bg-white py-20 md:py-28">
        <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Вопросы и ответы" title="Часто задаваемые вопросы" text="Не нашли ответ? Задайте вопрос риелтору — ответим в течение рабочего дня." />
            <Link href="/kontakty#forma" className="btn-dark mt-8">Задать вопрос</Link>
          </div>
          <FaqList items={FAQ} />
        </div>
      </section>

      <ContactSection />
    </>
  );
}
