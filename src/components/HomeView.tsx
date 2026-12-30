"use client";

import Image from "next/image";
import Link from "next/link";
import type { Agent } from "@prisma/client";
import type { PropertyView } from "@/lib/properties";
import { ADVANTAGES, FAQ, REVIEWS, SERVICES, WHY_US } from "@/lib/content";
import { IMG } from "@/lib/images";
import { BishkekScene } from "@/components/bishkek/BishkekScene";
import { CategoryCards } from "@/components/CategoryCards";
import { CountUp } from "@/components/CountUp";
import { DistrictTicker } from "@/components/DistrictTicker";
import { HomeStory } from "@/components/HomeStory";
import { Tunduk } from "@/components/Tunduk";
import { AiSearch } from "@/components/AiSearch";
import { HeroSearch } from "@/components/HeroSearch";
import { PropertyCard } from "@/components/PropertyCard";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { MortgageCalculator } from "@/components/MortgageCalculator";
import { ContactSection } from "@/components/ContactSection";
import { AgentCard } from "@/components/AgentCard";
import { FaqList } from "@/components/FaqList";
import { ArrowIcon, ServiceIcon, StarIcon } from "@/components/icons";
import { RatesSection, RatesStrip } from "@/components/Rates";
import { WeatherChip } from "@/components/weather/WeatherChip";
import type { Weather } from "@/lib/weather";
import { Price } from "@/components/Price";

type Props = {
  featured: PropertyView[];
  newbuilds: PropertyView[];
  agents: Agent[];
  counts: Record<string, number>;
  weather: Weather | null;
  districts: { district: string; count: number }[];
};

/** Главная страница. Сервер присылает только данные: готовая разметка приходила частями, и React иногда собирал страницу дважды */
export function HomeView({ featured, newbuilds, agents, counts, districts, weather }: Props) {
  return (
    <>
      {/* Главный экран: живой Бишкек */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-graphite-950 pb-[300px] pt-[88px] text-white md:justify-center md:pb-60 md:pt-32">
        <BishkekScene weather={weather} />
        <WeatherChip weather={weather} className="mx-5 mb-5 max-w-[calc(100%-112px)] self-start md:absolute md:end-[84px] md:top-[88px] md:m-0 md:max-w-none" />
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow animate-fade-up !text-sun">Недвижимость в Бишкеке</p>
            <h1 className="mt-4 animate-fade-up font-serif text-[44px] font-medium leading-[1.02] tracking-tight [animation-delay:120ms] [text-shadow:0_2px_24px_rgba(10,14,30,.35)] sm:text-6xl lg:text-[80px]">
              Найдём место, которое вы назовёте <em className="font-medium not-italic text-sun">домом</em>
            </h1>
            <p className="mt-5 max-w-xl animate-fade-up text-[17px] leading-relaxed text-white/90 [animation-delay:240ms] md:text-lg">
              Продажа и аренда квартир, домов и новостроек. Проверяем документы и ведём сделку до ключей.
            </p>
            <div className="mt-7 flex animate-fade-up flex-wrap gap-3 [animation-delay:360ms]">
              <Link href="/katalog" className="btn-brand max-sm:!px-5">Смотреть каталог <ArrowIcon className="h-4 w-4" /></Link>
              <Link href="/podbor" className="btn-ghost-light max-sm:!px-5"><span>Подобрать<span className="max-sm:hidden"> под мои задачи</span></span></Link>
            </div>
          </div>
        </div>
      </section>
      <div className="container relative z-10 -mt-9 flex animate-fade-up flex-col [animation-delay:480ms]">
        <HeroSearch />
        <AiSearch className="max-md:order-first max-md:mb-3 md:mt-3" />
        <RatesStrip />
      </div>

      {/* Категории */}
      <section aria-label="Категории недвижимости" className="py-14 md:py-20">
        <div className="container">
          <SectionHeading eyebrow="Категории" title="Что вы ищете?" />
          <div className="mt-8 md:mt-10">
            <CategoryCards counts={counts} />
          </div>
        </div>
      </section>

      <DistrictTicker items={districts} />

      {/* Популярные объекты */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Каталог" title="Популярные объекты" text="Избранные предложения, которые наши клиенты чаще всего просят показать." />
            <Link href="/katalog" className="btn-outline shrink-0">Весь каталог <ArrowIcon className="h-4 w-4" /></Link>
          </div>
          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 120} className="h-full"><PropertyCard p={p} /></Reveal>
            ))}
          </div>
          <p className="mt-8 text-sm text-graphite-500">Объявления с пометкой «Демо» — демонстрационные примеры для презентации сайта.</p>
        </div>
      </section>

      <HomeStory />

      {/* Новостройки */}
      <section className="aurora bg-graphite-950 py-20 text-mist-50 md:py-28">
        <Tunduk className="absolute -right-40 -top-40 -z-10 h-[560px] w-[560px] text-brand-400/15" />
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <Reveal>
              <SectionHeading
                light
                eyebrow="Новостройки Бишкека"
                title="Квартиры в новых ЖК от надёжных застройщиков"
                text="Проверяем разрешительную документацию, темпы строительства и репутацию застройщика. Помогаем получить рассрочку без переплат и скидку при полной оплате."
              />
              <ul className="mt-8 grid gap-3 text-mist-100/80 sm:grid-cols-2">
                {["Рассрочка до 24 месяцев", "Проверка разрешений на строительство", "Подбор планировки и этажа", "Контроль сдачи и приёмки"].map((x) => (
                  <li key={x} className="flex items-center gap-3"><span className="h-1.5 w-1.5 rounded-full bg-brand-400" />{x}</li>
                ))}
              </ul>
              <Link href="/katalog/novostroyki" className="btn-brand mt-10">Все новостройки <ArrowIcon className="h-4 w-4" /></Link>
            </Reveal>
            <Reveal delay={150} from="right">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                <Image src={IMG.city} alt="Современный жилой комплекс" fill sizes="(max-width: 1024px) 100vw, 55vw" className="animate-drift object-cover" />
              </div>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {newbuilds.map((p, i) => (
              <Reveal key={p.id} delay={i * 120}>
                <Link data-tilt href={`/obekty/${p.slug}`} className="group block overflow-hidden rounded-3xl border border-white/10 bg-white/5 transition duration-500 hover:-translate-y-1.5 hover:border-brand-500/60 hover:bg-white/10">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image src={p.images[0]} alt={p.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    {p.isDemo && <span className="absolute start-3 top-3 rounded-full bg-graphite-950/75 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider">Демо</span>}
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-brand-400">{p.complex}</p>
                    <h3 className="mt-1 font-semibold">{p.title}</h3>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <Price p={p} className="font-sans tabular-nums tracking-tight text-[22px] font-bold text-mist-50" secondaryClassName="!text-mist-100/70" />
                      <span className="text-end text-sm text-mist-100/60">Сдача:<br />{p.completion}</span>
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
                <div data-tilt className="group relative h-full overflow-hidden rounded-3xl border border-graphite-900/5 bg-white p-8 transition duration-500 before:absolute before:inset-x-0 before:bottom-0 before:h-1 before:origin-left before:scale-x-0 before:bg-brand-500 before:transition-transform before:duration-500 hover:-translate-y-1.5 hover:shadow-lift hover:before:scale-x-100">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-mist-100 text-brand-600 transition duration-500 group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white">
                    <ServiceIcon name={s.icon} className="draw h-7 w-7" />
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
        <Image src={IMG.mountains} alt="Горный хребет" fill sizes="100vw" className="-z-10 animate-drift object-cover" />
        <div className="absolute inset-0 -z-10 bg-graphite-950/80" />
        <Tunduk className="absolute -left-48 top-1/3 -z-10 h-[620px] w-[620px] text-sun/15" />
        <div className="container text-mist-50">
          <div className="grid gap-14 lg:grid-cols-2">
            <SectionHeading light eyebrow="Почему мы" title="Работаем так, как хотели бы, чтобы работали с нами" />
            <div className="grid grid-cols-2 gap-8">
              {ADVANTAGES.map((a) => (
                <Reveal key={a.label} from="left" className="border-s border-brand-500/50 ps-5">
                  <p className="font-sans text-3xl font-bold tracking-tight text-brand-300 md:text-4xl"><CountUp value={a.value} /></p>
                  <p className="mt-2 text-sm text-mist-100/70">{a.label}</p>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((w, i) => (
              <Reveal key={w.title} delay={i * 100}>
                <div className="h-full rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur transition duration-500 hover:-translate-y-1.5 hover:border-brand-500/60 hover:bg-white/10">
                  <span className="font-serif text-lg text-brand-400">0{i + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist-100/70">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-xs text-mist-100/70">Показатели приведены для демонстрации и заменяются реальными данными агентства.</p>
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
      <section id="otzyvy" className="bg-mist-100 py-20 md:py-28">
        <div className="container">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionHeading eyebrow="Отзывы" title="Что говорят клиенты" />
            <span className="inline-flex w-fit rounded-full border border-brand-600/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700">Демонстрационные отзывы</span>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r, i) => (
              <Reveal key={r.name} delay={i * 120}>
                <figure className="flex h-full flex-col rounded-3xl bg-white p-8 shadow-card transition duration-500 hover:-translate-y-1.5 hover:shadow-lift">
                  <div className="flex gap-1 text-sun" aria-label={`Оценка ${r.rating} из 5`}>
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

      <RatesSection />

      {/* Ипотека */}
      <section id="ipoteka" className="py-20 md:py-28">
        <div className="container">
          <SectionHeading eyebrow="Ипотечный калькулятор" title="Рассчитайте ежемесячный платёж" text="Подберите взнос, ставку и срок — расчёт обновляется мгновенно." />
          <Reveal from="zoom"><div className="mt-12 rounded-3xl bg-white p-6 shadow-card md:p-10">
            <MortgageCalculator defaultPrice={90000} />
          </div></Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="voprosy" className="bg-white py-20 md:py-28">
        <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Вопросы и ответы" title="Часто задаваемые вопросы" text="Не нашли ответ? Задайте вопрос риелтору — ответим в течение рабочего дня." />
            <Link href="/kontakty#forma" className="btn-dark mt-8">Задать вопрос</Link>
          </div>
          <Reveal from="right"><FaqList items={FAQ} /></Reveal>
        </div>
      </section>

      <ContactSection />
    </>
  );
}
