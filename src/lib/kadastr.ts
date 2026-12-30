import "server-only";
import sharp from "sharp";
import { headers } from "next/headers";
import { rateLimit } from "./rate-limit";

/**
 * Публичная кадастровая карта ГУ «Кадастр» (darek.kg/Map): открытый слой WMS без ключа.
 * Она работает только по http, поэтому браузер не может обратиться к ней с нашего https-сайта — запрос идёт через наш сервер.
 * Чтобы не нагружать государственный сервер, ответы хранятся в памяти, а одновременно идёт не больше четырёх запросов.
 */
const WMS = "http://map.darek.kg/qgis/qgis_mapserv.fcgi.exe";
const LAYERS = "Участки ЕНИ,Здания ЕНИ";
const R = 20037508.342789244;
const RAD = 6378137;

const HOUR = 3_600_000;
const cache = new Map<string, { at: number; value: Promise<unknown> }>();

/** Один и тот же запрос не повторяем; ошибку не запоминаем */
function once<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value as Promise<T>;
  const value = load();
  cache.delete(key);
  cache.set(key, { at: Date.now(), value });
  value.catch(() => cache.get(key)?.value === value && cache.delete(key));
  while (cache.size > 500) cache.delete(cache.keys().next().value!);
  return value;
}

let active = 0;
const queue: (() => void)[] = [];
async function slot<T>(run: () => Promise<T>): Promise<T> {
  if (active >= 4) {
    if (queue.length > 60) throw new Error("busy");
    await new Promise<void>((go) => queue.push(go));
  }
  active++;
  try {
    return await run();
  } finally {
    active--;
    queue.shift()?.();
  }
}

const ask = (params: Record<string, string | number>) =>
  slot(async () => {
    const q = new URLSearchParams({ map: "C:/OSGeo4W64/projects/ГИСАР/ГИСАР.qgz", SERVICE: "WMS", VERSION: "1.1.1", SRS: "EPSG:3857", STYLES: "" });
    for (const [k, v] of Object.entries(params)) q.set(k, String(v));
    const r = await fetch(`${WMS}?${q}`, { signal: AbortSignal.timeout(12_000), cache: "no-store", headers: { "User-Agent": "CityCenterSite/1.0" } });
    if (!r.ok) throw new Error(`kadastr ${r.status}`);
    return r;
  });

/** Не больше запросов, чем нужно живому человеку */
export async function allowed(kind: string, limit: number) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
  return rateLimit(`kadastr:${kind}:${ip}`, limit, 60_000);
}

/** Картинка участков и домов: квадрат 512×512 на карте, вдвое чётче для экранов телефонов */
export const kadastrTile = (z: number, x: number, y: number) =>
  once(`t${z}/${x}/${y}`, 24 * HOUR, async () => {
    const s = (2 * R) / 2 ** z;
    const r = await ask({
      REQUEST: "GetMap", LAYERS, FORMAT: "image/png", TRANSPARENT: "TRUE", WIDTH: 1024, HEIGHT: 1024, DPI: 192,
      BBOX: [-R + x * s, R - (y + 1) * s, -R + (x + 1) * s, R - y * s].join(","),
    });
    if (!r.headers.get("content-type")?.startsWith("image/")) throw new Error("kadastr: not an image");
    return new Uint8Array(await sharp(Buffer.from(await r.arrayBuffer())).png({ palette: true, colours: 64, effort: 4 }).toBuffer());
  });

export type Parcel = {
  code: string;
  address: string;
  /** Чем является: участок, жилой дом… */
  kind: string;
  purpose: string;
  ownership: string;
  /** Площадь по контуру на карте, м² */
  area: number;
  /** Контуры [широта, долгота] */
  shape: [number, number][][];
};
export type KadastrInfo = { parcel: Parcel | null; building: Parcel | null };

type Ring = [number, number][];
type Feature = { id: string; properties: Record<string, unknown>; geometry: { type: string; coordinates: Ring[] | Ring[][] } | null };

const toLatLng = ([x, y]: [number, number]): [number, number] => [
  Number((((2 * Math.atan(Math.exp(y / RAD)) - Math.PI / 2) * 180) / Math.PI).toFixed(6)),
  Number(((x / RAD) * (180 / Math.PI)).toFixed(6)),
];

/** Площадь фигуры в метрах: веб-карта растягивает землю, поэтому возвращаем настоящий масштаб широты */
function areaOf(polygons: Ring[][]) {
  const flat = (r: Ring) => Math.abs(r.reduce((sum, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return sum + (x - r[0][0]) * (b - r[0][1]) - (a - r[0][0]) * (y - r[0][1]); }, 0) / 2);
  const total = polygons.reduce((sum, [outer, ...holes]) => sum + flat(outer) - holes.reduce((h, r) => h + flat(r), 0), 0);
  const lat = (toLatLng(polygons[0][0][0])[0] * Math.PI) / 180;
  const e2 = 0.00669438;
  const w = 1 - e2 * Math.sin(lat) ** 2;
  return (total * Math.cos(lat) ** 2 * (1 - e2)) / w ** 2;
}

const text = (v: unknown) => {
  const s = typeof v === "string" ? v.trim() : "";
  return !s || s === "NULL" ? "" : s[0].toUpperCase() + s.slice(1);
};

/** Берём только сведения об объекте: остальные поля источника на сайт не попадают */
function toParcel(f?: Feature): Parcel | null {
  if (!f?.geometry) return null;
  const polygons = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as Ring[][];
  if (!polygons[0]?.[0]?.length) return null;
  const p = f.properties;
  return {
    code: text(p["Код ЕНИ"]),
    address: typeof p["Адрес"] === "string" ? p["Адрес"].trim() : "",
    kind: text(p["Форма использования"]),
    purpose: text(p["Целевое назначение"]),
    ownership: text(p["Форма собственности"]),
    area: Math.round(areaOf(polygons)),
    shape: polygons.map((poly) => poly[0].map(toLatLng)),
  };
}

const features = async (params: Record<string, string | number>) => {
  const r = await ask({ REQUEST: "GetFeatureInfo", INFO_FORMAT: "application/json", WITH_GEOMETRY: "TRUE", ...params });
  return ((await r.json()) as { features?: Feature[] }).features ?? [];
};

/** Участок и дом под точкой */
export const kadastrAt = (lat: number, lng: number) =>
  once(`i${lat.toFixed(5)},${lng.toFixed(5)}`, HOUR, async (): Promise<KadastrInfo> => {
    const x = (lng * Math.PI * RAD) / 180;
    const y = Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * RAD;
    const list = await features({ LAYERS, QUERY_LAYERS: LAYERS, BBOX: [x - 30, y - 30, x + 30, y + 30].join(","), WIDTH: 301, HEIGHT: 301, X: 150, Y: 150, FEATURE_COUNT: 6 });
    // Участки бывают вложенными: нужен самый маленький
    const pick = (layer: string) => list.filter((f) => f.id.startsWith(layer)).map(toParcel).filter((p): p is Parcel => !!p).sort((a, b) => a.area - b.area)[0] ?? null;
    return { parcel: pick("Участки"), building: pick("Здания") };
  });

/** Поиск по коду ЕНИ: 13 цифр, источник понимает запись 1-04-09-0029-0003 */
export const kadastrByCode = (digits: string) =>
  once(`c${digits}`, HOUR, async (): Promise<Parcel | null> => {
    const list = await features({ LAYERS: "Участки ЕНИ", QUERY_LAYERS: "Участки ЕНИ", FEATURE_COUNT: 1, FILTER: `Участки ЕНИ:"propcode" = '${digits.replace(/^(\d)(\d\d)(\d\d)(\d{4})(\d{4})$/, "$1-$2-$3-$4-$5")}'` });
    return toParcel(list[0]);
  });
