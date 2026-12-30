"use client";

import "leaflet/dist/leaflet.css";
import "./map.css";
import type * as Leaflet from "leaflet";
import Photo from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { GENPLAN, ROAD, ZONES, insideGenplan, zonePixel, type Zone } from "@/lib/genplan";
import type { KadastrInfo, Parcel } from "@/lib/kadastr";
import { objectPrice } from "@/lib/format";
import { ArrowIcon, CloseIcon, LayersIcon, LocateIcon, PinIcon, PlotIcon, SearchIcon } from "../icons";
import { useApp } from "../Providers";
import { useRates } from "../Rates";

export type MapObject = { id: number; slug: string; title: string; type: string; district: string; image: string | null; lat: number; lng: number; priceUsd: number; priceKgs: number | null };

type Mode = "plan" | "plots" | "both";
type ZoneAnswer = Zone | "road" | "none" | "loading";
type Picked = { lat: number; lng: number; zone: ZoneAnswer; info: KadastrInfo | "loading" | "error" };
type Found = { title: string; lat: number; lng: number; zoom: number };

const START: [number, number] = [42.8655, 74.6];
/** Ближе этого масштаба кадастр начинает показывать участки */
const PLOTS_ZOOM = 16;
const MODES = [
  { key: "plan", label: "Генплан", Icon: LayersIcon },
  { key: "plots", label: "Кадастр", Icon: PlotIcon },
  { key: "both", label: "Вместе", Icon: null },
] as const;

/** Цвет точки на картинке зон — это номер зоны */
async function zoneAt(lat: number, lng: number): Promise<ZoneAnswer> {
  if (!insideGenplan(lat, lng)) return "none";
  const { url, x, y } = zonePixel(lat, lng);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    return "none";
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, -x, -y);
  const id = ctx.getImageData(0, 0, 1, 1).data[0];
  return id === ROAD ? "road" : (ZONES.find((z) => z.id === id) ?? "none");
}

const nf = new Intl.NumberFormat("ru-RU");

export function CityMap({ objects }: { objects: MapObject[] }) {
  const { currency } = useApp();
  const usd = useRates().values.USD;
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const L = useRef<typeof Leaflet | null>(null);
  const layers = useRef<{ plan: Leaflet.TileLayer; plots: Leaflet.TileLayer; pins: Leaflet.LayerGroup; picked: Leaflet.LayerGroup } | null>(null);
  const turn = useRef(0);

  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>("plan");
  const [strength, setStrength] = useState(80);
  const [zoom, setZoom] = useState(12);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [object, setObject] = useState<MapObject | null>(null);
  const [plotsDown, setPlotsDown] = useState(false);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Found[]>([]);
  const [status, setStatus] = useState<"" | "busy" | "empty" | "error" | "nogeo">("");

  const pick = useCallback(async (lat: number, lng: number) => {
    const my = ++turn.current;
    const mine = () => my === turn.current;
    setObject(null);
    setPicked({ lat, lng, zone: "loading", info: "loading" });
    const lib = L.current, group = layers.current?.picked;
    if (!lib || !group) return;
    group.clearLayers();
    lib.marker([lat, lng], { icon: lib.divIcon({ className: "map-dot", iconSize: [14, 14] }), interactive: false, keyboard: false }).addTo(group);
    zoneAt(lat, lng).then((zone) => mine() && setPicked((p) => p && { ...p, zone }));
    try {
      const r = await fetch(`/api/kadastr/info?lat=${lat.toFixed(6)}&lng=${lng.toFixed(6)}`);
      if (!r.ok) throw new Error();
      const info: KadastrInfo = await r.json();
      if (!mine()) return;
      setPicked((p) => p && { ...p, info });
      const shape = (info.parcel ?? info.building)?.shape;
      if (shape) lib.polygon(shape, { className: "picked", color: "#1C41B0", weight: 3, fillColor: "#2F62F2", fillOpacity: 0.22, interactive: false }).addTo(group);
    } catch {
      if (mine()) setPicked((p) => p && { ...p, info: "error" });
    }
  }, []);

  /** Перелететь к месту и выбрать его. На телефоне карточка закрывает низ карты, поэтому точка встаёт выше середины */
  const go = useCallback((lat: number, lng: number, z: number) => {
    const m = map.current;
    if (!m) return;
    const { x: width, y: height } = m.getSize();
    const target = width < 640 ? m.unproject(m.project([lat, lng], z).add([0, height * 0.31]), z) : ([lat, lng] as [number, number]);
    m.flyTo(target, z, { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1.1 });
    pick(lat, lng);
  }, [pick]);

  // Карта создаётся один раз, уже в браузере
  useEffect(() => {
    let dead = false;
    let m: Leaflet.Map | undefined;
    import("leaflet").then((mod) => {
      if (dead || !box.current) return;
      const lib = (L.current = mod.default ?? mod);
      const q = new URLSearchParams(location.search);
      const lat = Number(q.get("lat")), lng = Number(q.get("lng"));
      const linked = insideGenplan(lat, lng);
      const startMode = q.get("sloy") === "kadastr" ? "plots" : q.get("sloy") === "vmeste" ? "both" : "plan";
      const tileSize = 512, zoomOffset = -1;
      m = map.current = lib.map(box.current, { zoomControl: false, attributionControl: false, scrollWheelZoom: false, minZoom: 11, maxZoom: 19, maxBounds: [[42.55, 74.15], [43.25, 75.05]], maxBoundsViscosity: 0.8 })
        .setView(linked ? [lat, lng] : START, linked ? 16 : innerWidth < 640 ? 12 : 13);
      lib.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, className: "base-tiles" }).addTo(m);
      layers.current = {
        plan: lib.tileLayer(`/genplan/${GENPLAN.version}/{z}/{x}/{y}.webp`, { tileSize, zoomOffset, minZoom: 11, maxNativeZoom: 17, maxZoom: 19, bounds: GENPLAN.bounds, className: "plan-tiles" }),
        plots: lib.tileLayer("/api/kadastr/tile/{z}/{x}/{y}", { tileSize, zoomOffset, minZoom: PLOTS_ZOOM, maxNativeZoom: 19, maxZoom: 19, className: "plots-tiles", updateWhenIdle: true, keepBuffer: 1 }),
        pins: lib.layerGroup().addTo(m),
        picked: lib.layerGroup().addTo(m),
      };
      layers.current.plots.on("tileerror", () => setPlotsDown(true)).on("tileload", () => setPlotsDown(false));
      m.on("zoomend", () => setZoom(m!.getZoom()));
      m.on("click", (e) => {
        const size = m!.getSize();
        if (size.x < 640) m!.panBy([e.containerPoint.x - size.x / 2, e.containerPoint.y - size.y * 0.19]);
        pick(e.latlng.lat, e.latlng.lng);
      });
      // Колёсико масштабирует только после нажатия на карту, иначе она мешает листать страницу
      m.on("mousedown", () => m!.scrollWheelZoom.enable()).on("mouseout", () => m!.scrollWheelZoom.disable());
      setZoom(m.getZoom());
      setMode(startMode);
      setReady(true);
    });
    return () => {
      dead = true;
      m?.remove();
      map.current = null;
    };
  }, [pick]);

  useEffect(() => {
    const m = map.current, l = layers.current;
    if (!ready || !m || !l) return;
    m.getContainer().classList.toggle("with-plan", mode !== "plots");
    if (mode === "plots") l.plan.remove(); else l.plan.addTo(m);
    if (mode === "plan") l.plots.remove(); else l.plots.addTo(m).bringToFront();
  }, [ready, mode]);

  useEffect(() => void layers.current?.plan.setOpacity(strength / 100), [ready, strength]);

  useEffect(() => {
    const lib = L.current, group = layers.current?.pins;
    if (!ready || !lib || !group) return;
    group.clearLayers();
    for (const o of objects) {
      const label = document.createElement("b");
      label.dataset.noT = "";
      label.textContent = objectPrice(o, currency, false, usd);
      lib.marker([o.lat, o.lng], { icon: lib.divIcon({ className: "map-pin", html: label, iconSize: [12, 12] }), title: o.title, riseOnHover: true })
        .on("click", () => {
          turn.current++;
          layers.current?.picked.clearLayers();
          setPicked(null);
          setObject(o);
        })
        .addTo(group);
    }
  }, [ready, objects, currency, usd]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    setFound([]);
    setStatus("busy");
    try {
      const digits = text.replace(/\D/g, "");
      if (/^[\d\s-]+$/.test(text) && digits.length >= 13) {
        const r = await fetch(`/api/kadastr/kod?kod=${digits.slice(0, 13)}`);
        if (!r.ok) throw new Error();
        const { parcel }: { parcel: Parcel | null } = await r.json();
        if (!parcel || !L.current) return setStatus("empty");
        const c = L.current.latLngBounds(parcel.shape.flat()).getCenter();
        setStatus("");
        if (mode === "plan") setMode("both");
        return go(c.lat, c.lng, 18);
      }
      const q = new URLSearchParams({ q: /бишкек|bishkek/i.test(text) ? text : `${text}, Бишкек`, format: "jsonv2", limit: "5", viewbox: "74.35,43.08,74.80,42.70", bounded: "1", "accept-language": "ru" });
      const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`);
      if (!r.ok) throw new Error();
      const list: { display_name: string; lat: string; lon: string; place_rank: number }[] = await r.json();
      const seen = new Set<string>();
      const places = list
        .map((p) => ({ title: p.display_name.split(", ").slice(0, 3).join(", "), lat: Number(p.lat), lng: Number(p.lon), zoom: p.place_rank >= 28 ? 18 : p.place_rank >= 24 ? 17 : 15 }))
        .filter((p) => !seen.has(p.title) && seen.add(p.title));
      if (!places.length) return setStatus("empty");
      setStatus("");
      if (places.length === 1) return go(places[0].lat, places[0].lng, places[0].zoom);
      setFound(places);
    } catch {
      setStatus("error");
    }
  }

  function locate() {
    setStatus("busy");
    if (!navigator.geolocation) return setStatus("nogeo");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!insideGenplan(coords.latitude, coords.longitude)) return setStatus("nogeo");
        setStatus("");
        go(coords.latitude, coords.longitude, 17);
      },
      () => setStatus("nogeo"),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  const close = () => {
    turn.current++;
    layers.current?.picked.clearLayers();
    setPicked(null);
    setObject(null);
  };

  const round = "grid h-11 w-11 place-items-center rounded-full bg-white text-graphite-800 shadow-soft transition hover:text-brand-600 active:scale-95 disabled:opacity-40";
  const message =
    status === "empty" ? "Ничего не нашли. Попробуйте написать улицу или район по-другому." :
    status === "error" ? "Поиск сейчас не отвечает. Попробуйте чуть позже." :
    status === "nogeo" ? "Не получилось определить место в Бишкеке." : "";
  const hint = mode !== "plan" && zoom < PLOTS_ZOOM ? "far" : mode !== "plan" && plotsDown ? "down" : "";

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-card">
      <div className="flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center">
        <div role="group" aria-label="Слой карты" className="relative grid shrink-0 grid-cols-3 rounded-2xl bg-mist-100 p-1 lg:w-[350px]">
          <span aria-hidden className="absolute inset-y-1 start-1 w-[calc((100%-8px)/3)] rounded-xl bg-brand-500 shadow-soft transition-transform duration-300 ease-out" style={{ transform: `translateX(calc(${MODES.findIndex((x) => x.key === mode)} * 100% * var(--dir, 1)))` }} />
          {MODES.map(({ key, label, Icon }) => (
            <button key={key} type="button" aria-pressed={mode === key} onClick={() => { setMode(key); if (key !== "plan" && map.current && map.current.getZoom() < PLOTS_ZOOM && picked) map.current.setView([picked.lat, picked.lng], 17); }}
              className={`relative flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-1.5 text-sm font-semibold transition-colors ${mode === key ? "text-white" : "text-graphite-700 hover:text-brand-600"}`}>
              {Icon && <Icon className="h-[18px] w-[18px] shrink-0 max-[374px]:hidden" />}<span>{label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={search} role="search" className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-graphite-500" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); setStatus(""); setFound([]); }} type="search" enterKeyHint="search" aria-label="Поиск на карте" placeholder="Улица или код ЕНИ"
            className="h-[52px] w-full rounded-2xl border border-graphite-900/10 bg-white pe-24 ps-12 text-base outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 [&::-webkit-search-cancel-button]:hidden" />
          <button type="submit" disabled={status === "busy"} className="absolute end-1.5 top-1.5 h-10 rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60">Найти</button>
          {(found.length > 0 || message) && (
            <div className="absolute inset-x-0 top-full z-[1200] mt-2 animate-drop overflow-hidden rounded-2xl bg-white shadow-lift" role="status">
              {message ? <p className="px-4 py-3 text-sm text-graphite-700">{message}</p> : found.map((f) => (
                <button key={f.title} type="button" onClick={() => { setFound([]); go(f.lat, f.lng, f.zoom); }} className="flex w-full items-center gap-3 px-4 py-3 text-start text-sm transition hover:bg-mist-100">
                  <PinIcon className="h-5 w-5 shrink-0 text-brand-500" /><span data-no-t>{f.title}</span>
                </button>
              ))}
            </div>
          )}
        </form>

        <label className={`flex items-center gap-3 text-sm text-graphite-600 transition-opacity lg:w-44 ${mode === "plots" ? "opacity-40" : ""}`}>
          <span className="shrink-0">Яркость</span>
          <input type="range" min={25} max={100} step={5} value={strength} disabled={mode === "plots"} onChange={(e) => setStrength(Number(e.target.value))} className="range w-full bg-mist-200" aria-label="Яркость генплана" />
        </label>
      </div>

      <div className="relative">
        {/* z-0: слои карты не должны перекрывать шапку сайта */}
        <div ref={box} dir="ltr" aria-label="Карта Бишкека" className="city-map z-0 h-[68vh] min-h-[430px] w-full sm:h-[74vh]" />
        {!ready && <div className="absolute inset-0 grid place-items-center text-graphite-500">Загружаем карту…</div>}

        <div className="absolute end-3 top-3 z-[5] flex flex-col gap-2">
          <button type="button" className={round} aria-label="Приблизить" disabled={zoom >= 19} onClick={() => map.current?.zoomIn()}><span aria-hidden className="text-2xl leading-none">+</span></button>
          <button type="button" className={round} aria-label="Отдалить" disabled={zoom <= 11} onClick={() => map.current?.zoomOut()}><span aria-hidden className="text-2xl leading-none">−</span></button>
          <button type="button" className={round} aria-label="Где я" title="Где я" onClick={locate}><LocateIcon className="h-5 w-5" /></button>
        </div>

        {hint && (
          <div className="absolute start-3 top-3 z-[5] max-w-[calc(100%-5.5rem)] animate-drop" role="status">
            {hint === "far" ? (
              <button type="button" onClick={() => map.current?.setZoom(PLOTS_ZOOM + 1)} className="rounded-2xl bg-graphite-900 px-4 py-2.5 text-start text-sm font-medium text-white shadow-lift transition hover:bg-brand-600">Приблизьте карту, чтобы увидеть участки</button>
            ) : (
              <p className="rounded-2xl bg-white px-4 py-2.5 text-sm font-medium text-graphite-800 shadow-lift">Государственная карта сейчас отвечает с перебоями</p>
            )}
          </div>
        )}

        {(picked || object) && (
          <section aria-label="Сведения о месте" className="absolute inset-x-2 bottom-8 z-[6] max-h-[62%] animate-drop overflow-y-auto rounded-3xl bg-white p-5 shadow-lift sm:end-auto sm:start-3 sm:w-[370px]">
            <button type="button" onClick={close} aria-label="Закрыть" className="absolute end-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-mist-100 transition hover:bg-mist-200"><CloseIcon className="h-5 w-5" /></button>
            {object && <ObjectCard o={object} price={objectPrice(object, currency, true, usd)} />}
            {picked && <PlaceCard p={picked} />}
          </section>
        )}

        <p dir="ltr" className="absolute bottom-0 end-0 z-[4] rounded-ss-lg bg-white/90 px-2 py-0.5 text-xs text-graphite-600" data-no-t>
          © <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>
          {mode !== "plots" && <> · <a className="underline" href={GENPLAN.source} target="_blank" rel="noopener noreferrer">genplan.bishkek.gov.kg</a></>}
          {mode !== "plan" && <> · <a className="underline" href="http://darek.kg/Map" target="_blank" rel="noopener noreferrer">darek.kg</a></>}
        </p>
      </div>
    </div>
  );
}

function ObjectCard({ o, price }: { o: MapObject; price: string }) {
  return (
    <>
      {o.image && <div className="relative mb-4 h-24 overflow-hidden rounded-2xl bg-mist-200 sm:h-40"><Photo src={o.image} alt="" fill sizes="370px" className="object-cover" /></div>}
      <p className="pe-10 font-serif text-2xl" data-no-t>{price}</p>
      <h2 className="mt-1 font-semibold">{o.title}</h2>
      <p className="mt-1 text-sm text-graphite-600">{o.district}</p>
      <p className="mt-2 text-sm text-graphite-600">Место показано примерно. Точный адрес сообщим при записи на просмотр.</p>
      <Link href={`/obekty/${o.slug}`} className="btn-brand mt-4 w-full">Смотреть объект <ArrowIcon className="h-4 w-4" /></Link>
    </>
  );
}

function PlaceCard({ p }: { p: Picked }) {
  const plot = typeof p.info === "object" ? p.info.parcel : null;
  const house = typeof p.info === "object" ? p.info.building : null;
  const main = plot ?? house;
  const rows: [string, string, boolean][] = main
    ? [["Код ЕНИ", main.code, true], ["Назначение", main.purpose, false], ["Собственность", main.ownership, false], ["На участке", plot && house ? house.kind : "", false]]
    : [];
  return (
    <>
      <p className="pe-12 text-sm font-semibold text-graphite-500">Генплан до 2050 года</p>
      {p.zone === "loading" ? <Skeleton /> : p.zone === "road" ? (
        <p className="mt-2">Здесь на чертеже улица или надпись. Нажмите чуть в стороне.</p>
      ) : p.zone === "none" ? (
        <p className="mt-2">Для этого места зона в генплане не указана.</p>
      ) : (
        <div className="mt-2 flex items-start gap-3">
          <span aria-hidden className={`mt-1 h-7 w-7 shrink-0 animate-pop rounded-lg ring-1 ring-graphite-900/20 ${p.zone.id === 21 ? "zone-hatch" : ""}`} style={{ backgroundColor: p.zone.color }} />
          <div>
            <h2 className="text-lg font-semibold leading-snug">{p.zone.title}</h2>
            {p.zone.note !== p.zone.title && <p className="mt-0.5 text-sm text-graphite-600">{p.zone.note}</p>}
          </div>
        </div>
      )}

      <p className="mt-5 border-t border-graphite-900/10 pt-4 text-sm font-semibold text-graphite-500">Кадастр</p>
      {p.info === "loading" ? <Skeleton /> : p.info === "error" ? (
        <p className="mt-2">Государственная карта сейчас не отвечает. Попробуйте позже.</p>
      ) : !main ? (
        <p className="mt-2">Здесь участок на карте не отмечен.</p>
      ) : (
        <>
          {main.address && <h2 className="mt-2 text-lg font-semibold leading-snug" data-no-t dir="ltr">{main.address}</h2>}
          <dl className="mt-2 text-sm">
            {rows.filter(([, v]) => v).map(([k, v, code]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-graphite-900/5 py-2">
                <dt className="text-graphite-600">{k}</dt>
                <dd className="text-end font-semibold">{code ? <span data-no-t dir="ltr">{v}</span> : v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-graphite-600">Площадь по карте</dt>
              <dd className="text-end font-semibold">{`≈ ${nf.format(main.area)} м²`}</dd>
            </div>
          </dl>
        </>
      )}
      <p className="mt-3 text-xs text-graphite-600">Для справки: это не официальный документ.</p>
    </>
  );
}

const Skeleton = () => (
  <div className="mt-3 animate-pulse space-y-2" aria-hidden><div className="h-5 w-3/4 rounded bg-mist-200" /><div className="h-4 w-1/2 rounded bg-mist-100" /></div>
);
