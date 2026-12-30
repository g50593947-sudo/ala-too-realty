"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CatalogParams } from "@/lib/properties";
import { FLOOR_OPTIONS, FURNITURE, HOUSING_CLASSES, REPAIRS, ROOM_OPTIONS, SERIES, hasField, type Facets } from "@/lib/options";
import { DISTRICTS, typeBySlug } from "@/lib/site";
import { OptionPicker } from "./OptionPicker";
import { TypeOptions } from "./TypeOptions";
import { VoiceSearch } from "./VoiceSearch";
import { SearchIcon } from "./icons";

const same = (list: readonly string[]) => list.map((v) => ({ value: v, label: v }));
const DISTRICT_OPTIONS = same(DISTRICTS);
const CLASS_OPTIONS = same(HOUSING_CLASSES);
const SERIES_OPTIONS = same(SERIES);
const FURNITURE_OPTIONS = same(FURNITURE);
const REPAIR_OPTIONS = same(REPAIRS);

type Props = { params: CatalogParams; facets: Facets; activeCount: number };

export function CatalogFilters(props: Props) {
  // «Сбросить» очищает и то, что выбрали, но ещё не применили
  const [resetKey, setResetKey] = useState(0);
  return <FiltersForm key={`${resetKey}-${JSON.stringify(props.params)}`} {...props} onReset={() => setResetKey((k) => k + 1)} />;
}

function FiltersForm({ params, facets, activeCount, onReset }: Props & { onReset: () => void }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tip, setTip] = useState(params.tip ?? "");
  // Аренду обычно считают в сомах, продажу — в долларах
  const [picked, setPicked] = useState(params.valyuta);
  const type = typeBySlug(tip);
  const currency = picked ?? (type?.deal === "rent" ? "kgs" : "usd");
  const sign = currency === "kgs" ? "сом" : "$";
  const has = (f: Parameters<typeof hasField>[1]) => hasField(type?.value, f);
  // Счётчики посчитаны для типа из адресной строки; при смене типа до применения они были бы неверными
  const counts = tip === (params.tip ?? "") ? facets : undefined;

  function apply(form: HTMLFormElement) {
    const qs = new URLSearchParams();
    for (const [k, v] of new FormData(form)) {
      const s = String(v).trim();
      if (s) qs.append(k, s);
    }
    if (!qs.has("cenaOt") && !qs.has("cenaDo")) qs.delete("valyuta");
    const s = qs.toString();
    router.push(s ? `/katalog?${s}` : "/katalog", { scroll: false });
    setMobileOpen(false);
  }

  return (
    <form
      action="/katalog"
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      className="rounded-2xl bg-white p-5 shadow-card"
    >
      <div className="flex flex-wrap gap-2 lg:flex-nowrap">
        <label className="relative min-w-0 flex-1 max-lg:basis-full">
          <span className="sr-only">Поиск по каталогу</span>
          <SearchIcon className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-graphite-400" />
          <input name="q" defaultValue={params.q} placeholder="Поиск: ЖК, улица, район, особенности…" className="field !ps-11" />
        </label>
        <VoiceSearch className="!h-12 !w-12" />
        <button type="button" onClick={() => setMobileOpen((v) => !v)} className="btn-outline flex-1 !px-4 lg:hidden" aria-expanded={mobileOpen} aria-controls="filters-panel">
          Фильтры{activeCount ? ` (${activeCount})` : ""}
        </button>
        <button type="submit" className="btn-dark hidden lg:inline-flex">Найти</button>
      </div>

      <div id="filters-panel" className={`mt-4 gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-4 ${mobileOpen ? "grid max-lg:animate-drop" : "hidden"}`}>
        <label className="block">
          <span className="filter-label">Категория</span>
          <select name="tip" value={tip} onChange={(e) => setTip(e.target.value)} className="field">
            <option value="">Все категории</option>
            <TypeOptions by="slug" />
          </select>
        </label>
        <div>
          <span className="filter-label">Район</span>
          <OptionPicker name="rayon" title="Район Бишкека" placeholder="Весь Бишкек" options={DISTRICT_OPTIONS} defaultValue={params.rayon} counts={counts?.rayon} />
        </div>
        {has("rooms") && (
          <div>
            <span className="filter-label">Комнат</span>
            <OptionPicker name="komnaty" title="Количество комнат" placeholder="Любое" options={ROOM_OPTIONS} defaultValue={params.komnaty} counts={counts?.komnaty} />
          </div>
        )}
        <fieldset className="block">
          <legend className="filter-label">Цена{type?.unit ? ` / ${type.unit}` : ""}</legend>
          <div className="flex gap-2">
            <input name="cenaOt" type="number" min={0} step="any" inputMode="numeric" defaultValue={params.cenaOt} placeholder="от" aria-label={`Цена от, ${sign}`} className="field min-w-0 !px-3" />
            <input name="cenaDo" type="number" min={0} step="any" inputMode="numeric" defaultValue={params.cenaDo} placeholder="до" aria-label={`Цена до, ${sign}`} className="field min-w-0 !px-3" />
            <select name="valyuta" aria-label="Валюта цены" value={currency} onChange={(e) => setPicked(e.target.value)} className="field !w-[76px] shrink-0 !px-2">
              <option value="usd">$</option>
              <option value="kgs">сом</option>
            </select>
          </div>
        </fieldset>
        <fieldset className="block">
          <legend className="filter-label">Площадь, м²</legend>
          <div className="flex gap-2">
            <input name="ploshchadOt" type="number" min={0} step="any" inputMode="decimal" defaultValue={params.ploshchadOt} placeholder="от" aria-label="Площадь от, м²" className="field" />
            <input name="ploshchadDo" type="number" min={0} step="any" inputMode="decimal" defaultValue={params.ploshchadDo} placeholder="до" aria-label="Площадь до, м²" className="field" />
          </div>
        </fieldset>
        {has("floor") && (
          <div>
            <span className="filter-label">Этаж</span>
            <OptionPicker name="etazh" title="Этаж" placeholder="Любой" options={FLOOR_OPTIONS} defaultValue={params.etazh} counts={counts?.etazh} grid />
          </div>
        )}
        {has("floorsTotal") && (
          <fieldset className="block">
            <legend className="filter-label">Этажей в доме</legend>
            <div className="flex gap-2">
              <input name="etazheyOt" type="number" min={1} inputMode="numeric" defaultValue={params.etazheyOt} placeholder="от" aria-label="Этажей в доме от" className="field" />
              <input name="etazheyDo" type="number" min={1} inputMode="numeric" defaultValue={params.etazheyDo} placeholder="до" aria-label="Этажей в доме до" className="field" />
            </div>
          </fieldset>
        )}
        {has("condition") && (
          <div>
            <span className="filter-label">Ремонт</span>
            <OptionPicker name="remont" title="Ремонт" placeholder="Любой" options={REPAIR_OPTIONS} defaultValue={params.remont} counts={counts?.remont} />
          </div>
        )}
        {has("furniture") && (
          <div>
            <span className="filter-label">Мебель</span>
            <OptionPicker name="mebel" title="Мебель" placeholder="Не важно" options={FURNITURE_OPTIONS} defaultValue={params.mebel} counts={counts?.mebel} />
          </div>
        )}
        {has("series") && (
          <div>
            <span className="filter-label">Серия</span>
            <OptionPicker name="seriya" title="Серия" placeholder="Любая" options={SERIES_OPTIONS} defaultValue={params.seriya} counts={counts?.seriya} />
          </div>
        )}
        {has("housingClass") && (
          <div>
            <span className="filter-label">Класс жилья</span>
            <OptionPicker name="klass" title="Класс жилья" placeholder="Любой" options={CLASS_OPTIONS} defaultValue={params.klass} counts={counts?.klass} />
          </div>
        )}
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
        <div className="flex flex-col gap-3 sm:col-span-2 lg:col-span-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {has("floor") && (
              <>
                <label className="flex items-center gap-2.5 py-1"><input type="checkbox" name="nePervyy" value="1" defaultChecked={!!params.nePervyy} className="h-5 w-5 accent-brand-500" />Не первый этаж</label>
                <label className="flex items-center gap-2.5 py-1"><input type="checkbox" name="nePosledniy" value="1" defaultChecked={!!params.nePosledniy} className="h-5 w-5 accent-brand-500" />Не последний этаж</label>
              </>
            )}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => { onReset(); router.push("/katalog", { scroll: false }); }} className="btn-outline flex-1 lg:flex-none">Сбросить</button>
            <button type="submit" className="btn-brand flex-1 lg:flex-none">Показать</button>
          </div>
        </div>
      </div>
    </form>
  );
}
