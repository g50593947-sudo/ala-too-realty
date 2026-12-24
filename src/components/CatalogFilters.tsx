"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { CatalogParams } from "@/lib/properties";
import { DISTRICTS, PROPERTY_TYPES } from "@/lib/site";
import { SearchIcon } from "./icons";

const KEYS: (keyof CatalogParams)[] = ["q", "tip", "rayon", "komnaty", "cenaOt", "cenaDo", "ploshchadOt", "ploshchadDo", "sort"];

export function CatalogFilters({ params }: { params: CatalogParams }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  function apply(form: HTMLFormElement) {
    const fd = new FormData(form);
    const qs = new URLSearchParams();
    for (const k of KEYS) {
      const v = String(fd.get(k) ?? "").trim();
      if (v) qs.set(k, v);
    }
    const s = qs.toString();
    router.push(s ? `/katalog?${s}` : "/katalog", { scroll: false });
    setMobileOpen(false);
  }

  const activeCount = KEYS.filter((k) => k !== "sort" && params[k]).length;

  return (
    <form
      ref={formRef}
      action="/katalog"
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      className="rounded-2xl bg-white p-5 shadow-card"
      key={JSON.stringify(params)}
    >
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Поиск по каталогу</span>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-graphite-400" />
          <input name="q" defaultValue={params.q} placeholder="Поиск: ЖК, улица, район, особенности…" className="field !pl-11" />
        </label>
        <button type="button" onClick={() => setMobileOpen((v) => !v)} className="btn-outline !px-4 lg:hidden" aria-expanded={mobileOpen} aria-controls="filters-panel">
          Фильтры{activeCount ? ` (${activeCount})` : ""}
        </button>
        <button type="submit" className="btn-dark hidden lg:inline-flex">Найти</button>
      </div>

      <div id="filters-panel" className={`mt-4 gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-3 ${mobileOpen ? "grid" : "hidden"}`}>
        <label className="block">
          <span className="filter-label">Тип недвижимости</span>
          <select name="tip" defaultValue={params.tip ?? ""} className="field">
            <option value="">Все типы</option>
            {PROPERTY_TYPES.map((t) => <option key={t.slug} value={t.slug}>{t.plural}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="filter-label">Район</span>
          <select name="rayon" defaultValue={params.rayon ?? ""} className="field">
            <option value="">Весь Бишкек</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="filter-label">Комнат</span>
          <select name="komnaty" defaultValue={params.komnaty ?? ""} className="field">
            <option value="">Любое</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4 и более</option>
          </select>
        </label>
        <fieldset className="block">
          <legend className="filter-label">Цена, $</legend>
          <div className="flex gap-2">
            <input name="cenaOt" type="number" min={0} step={1000} defaultValue={params.cenaOt} placeholder="от" aria-label="Цена от, $" className="field" />
            <input name="cenaDo" type="number" min={0} step={1000} defaultValue={params.cenaDo} placeholder="до" aria-label="Цена до, $" className="field" />
          </div>
        </fieldset>
        <fieldset className="block">
          <legend className="filter-label">Площадь, м²</legend>
          <div className="flex gap-2">
            <input name="ploshchadOt" type="number" min={0} defaultValue={params.ploshchadOt} placeholder="от" aria-label="Площадь от, м²" className="field" />
            <input name="ploshchadDo" type="number" min={0} defaultValue={params.ploshchadDo} placeholder="до" aria-label="Площадь до, м²" className="field" />
          </div>
        </fieldset>
        <label className="block">
          <span className="filter-label">Сортировка</span>
          <select
            name="sort"
            defaultValue={params.sort ?? ""}
            className="field"
            onChange={(e) => e.currentTarget.form && apply(e.currentTarget.form)}
          >
            <option value="">Сначала новые</option>
            <option value="price_asc">Сначала дешевле</option>
            <option value="price_desc">Сначала дороже</option>
            <option value="area_desc">По площади</option>
          </select>
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3 lg:justify-end">
          <button type="button" onClick={() => router.push("/katalog", { scroll: false })} className="btn-outline flex-1 lg:flex-none">Сбросить</button>
          <button type="submit" className="btn-gold flex-1 lg:flex-none">Показать</button>
        </div>
      </div>
    </form>
  );
}
