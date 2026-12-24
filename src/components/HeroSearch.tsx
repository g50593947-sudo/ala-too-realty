import { DISTRICTS, PROPERTY_TYPES } from "@/lib/site";
import { SearchIcon } from "./icons";

/** Поиск на главном экране: обычная GET-форма, работает даже без JavaScript */
export function HeroSearch() {
  return (
    <form action="/katalog" method="get" role="search" aria-label="Поиск недвижимости" className="rounded-2xl bg-white/95 p-3 text-graphite-900 shadow-soft backdrop-blur md:rounded-full md:p-2">
      <div className="grid gap-2 md:grid-cols-[1.3fr_1fr_1fr_0.8fr_1fr_auto] md:items-center md:gap-0">
        <label className="hero-field md:border-r">
          <span className="hero-label">Поиск</span>
          <input name="q" placeholder="ЖК, улица, район…" className="hero-input" />
        </label>
        <label className="hero-field md:border-r">
          <span className="hero-label">Тип</span>
          <select name="tip" className="hero-input" defaultValue="">
            <option value="">Любой</option>
            {PROPERTY_TYPES.map((t) => <option key={t.slug} value={t.slug}>{t.plural}</option>)}
          </select>
        </label>
        <label className="hero-field md:border-r">
          <span className="hero-label">Район</span>
          <select name="rayon" className="hero-input" defaultValue="">
            <option value="">Весь Бишкек</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label className="hero-field md:border-r">
          <span className="hero-label">Комнаты</span>
          <select name="komnaty" className="hero-input" defaultValue="">
            <option value="">Любое</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4+</option>
          </select>
        </label>
        <label className="hero-field">
          <span className="hero-label">Цена до, $</span>
          <input name="cenaDo" type="number" min={0} step={1000} inputMode="numeric" placeholder="Без ограничений" className="hero-input" />
        </label>
        <button type="submit" className="btn-gold h-14 md:ml-2 md:h-[58px] md:rounded-full md:px-7">
          <SearchIcon className="h-5 w-5" /> Найти
        </button>
      </div>
    </form>
  );
}
