import { DISTRICTS } from "@/lib/site";
import { ROOM_OPTIONS } from "@/lib/options";
import { TypeOptions } from "./TypeOptions";
import { VoiceSearch } from "./VoiceSearch";
import { SearchIcon } from "./icons";

/** Поиск на главном экране: обычная GET-форма, работает даже без JavaScript */
export function HeroSearch() {
  return (
    <form action="/katalog" method="get" role="search" aria-label="Поиск недвижимости" className="rounded-2xl bg-white/95 p-3 text-graphite-900 shadow-soft backdrop-blur md:rounded-full md:p-2">
      <div className="grid gap-2 md:grid-cols-[1.3fr_1fr_1fr_0.8fr_1fr_auto] md:items-center md:gap-0">
        <div className="flex items-center gap-2 pe-3 md:border-e md:border-graphite-900/10">
          <label className="hero-field min-w-0 flex-1 md:!border-r-0">
            <span className="hero-label">Поиск</span>
            <input name="q" placeholder="ЖК, улица, район…" className="hero-input" />
          </label>
          <VoiceSearch />
        </div>
        <label className="hero-field md:border-e">
          <span className="hero-label">Категория</span>
          <select name="tip" className="hero-input" defaultValue="">
            <option value="">Все</option>
            <TypeOptions by="slug" />
          </select>
        </label>
        <label className="hero-field md:border-e">
          <span className="hero-label">Район</span>
          <select name="rayon" className="hero-input" defaultValue="">
            <option value="">Весь Бишкек</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label className="hero-field md:border-e">
          <span className="hero-label">Комнаты</span>
          <select name="komnaty" className="hero-input" defaultValue="">
            <option value="">Любое</option>
            {ROOM_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </label>
        <div className="hero-field">
          <label htmlFor="hero-price" className="hero-label">Цена до</label>
          <span className="flex items-center">
            <input id="hero-price" name="cenaDo" type="number" min={0} step="any" inputMode="numeric" placeholder="Любая" className="hero-input min-w-0" />
            <select name="valyuta" aria-label="Валюта цены" defaultValue="usd" className="shrink-0 bg-transparent py-1 text-[15px] font-medium outline-none">
              <option value="usd">$</option>
              <option value="kgs">сом</option>
            </select>
          </span>
        </div>
        <button type="submit" className="btn-brand h-14 md:ms-2 md:h-[58px] md:rounded-full md:px-7">
          <SearchIcon className="h-5 w-5" /> Найти
        </button>
      </div>
    </form>
  );
}
