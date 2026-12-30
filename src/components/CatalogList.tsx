"use client";

import Link from "next/link";
import { activeFilters } from "@/lib/active-filters";
import type { Facets } from "@/lib/options";
import type { CatalogParams, PropertyView } from "@/lib/properties";
import { PROPERTY_TYPES, typeBySlug } from "@/lib/site";
import { plural } from "@/lib/format";
import { AiSearch } from "./AiSearch";
import { CatalogFilters } from "./CatalogFilters";
import { PropertyCard } from "./PropertyCard";
import { Reveal } from "./Reveal";

/** Вид каталога. Данные готовит CatalogView: с сервера приходят только они, чтобы страница не собиралась дважды */
export function CatalogList({ params, items, facets }: { params: CatalogParams; items: PropertyView[]; facets: Facets }) {
  const active = activeFilters(params);
  const type = typeBySlug(params.tip);
  const title = type ? type.plural : "Каталог недвижимости";

  return (
    <div className="pb-24 pt-[112px]">
      <div className="container">
        <nav aria-label="Хлебные крошки" className="text-sm text-graphite-500">
          <Link href="/" className="hover:text-brand-700">Главная</Link> <span className="mx-1.5">/</span>
          {type ? <><Link href="/katalog" className="hover:text-brand-700">Каталог</Link> <span className="mx-1.5">/</span> {type.plural}</> : "Каталог"}
        </nav>
        <h1 className="mt-4 animate-fade-up font-serif text-5xl font-medium md:text-6xl">{title} в Бишкеке</h1>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:flex-wrap">
          <Link href="/katalog" className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition duration-300 active:scale-95 ${!type ? "border-graphite-900 bg-graphite-900 text-white" : "border-graphite-900/15 bg-white hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-card"}`}>Все</Link>
          {PROPERTY_TYPES.map((t, i) => (
            <Link key={t.slug} href={`/katalog/${t.slug}`} style={{ animationDelay: `${i * 45}ms` }} className={`animate-fade-up shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition duration-300 active:scale-95 ${type?.slug === t.slug ? "border-graphite-900 bg-graphite-900 text-white" : "border-graphite-900/15 bg-white hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-card"}`}>{t.plural}</Link>
          ))}
        </div>

        <AiSearch className="mt-6" />
        <div className="mt-6"><CatalogFilters params={params} facets={facets} activeCount={active.length} /></div>

        {active.length > 0 && (
          <ul aria-label="Выбранные фильтры" className="mt-5 flex flex-wrap gap-2">
            {active.map((f) => (
              <li key={f.text} className="animate-pop">
                <Link href={f.href} scroll={false} aria-label={`Убрать фильтр: ${f.text}`} className="inline-flex items-center gap-2 rounded-full border border-brand-500/40 bg-white px-3.5 py-2 text-sm transition hover:border-brand-500">
                  {f.text}<span aria-hidden className="text-graphite-400">✕</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8 text-graphite-600" aria-live="polite">
          Найдено <strong className="text-graphite-950">{items.length}</strong> {plural(items.length, ["объект", "объекта", "объектов"])}
        </p>

        {items.length ? (
          <div className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p, i) => i < 3
              ? <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}><PropertyCard p={p} priority /></div>
              : <Reveal key={p.id} delay={(i % 3) * 100} className="h-full"><PropertyCard p={p} /></Reveal>)}
          </div>
        ) : (
          <div className="mt-6 animate-fade-up rounded-3xl bg-white p-10 text-center shadow-card">
            <p className="font-serif text-3xl">{active.length ? "По вашему запросу ничего не найдено" : "Пока нет объявлений"}</p>
            <p className="mx-auto mt-3 max-w-md text-graphite-600">{active.length ? "Попробуйте изменить фильтры или оставьте заявку" : "Оставьте заявку"} — риелтор подберёт варианты, которых ещё нет на сайте.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/katalog" className="btn-outline">{active.length ? "Сбросить фильтры" : "Весь каталог"}</Link>
              <Link href="/podbor" className="btn-brand">Подобрать недвижимость</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
