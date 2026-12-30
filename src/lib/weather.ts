import "server-only";
import { SITE } from "./site";

export type WeatherKind = "clear" | "clouds" | "overcast" | "mist" | "fog" | "rain" | "snow" | "storm";
/** power: 1 слабый, 2 обычный, 3 сильный; wind — м/с; source — центр города или запасной аэропорт */
export type Weather = { kind: WeatherKind; power: 1 | 2 | 3; label: string; temp: number; wind: number; source: "city" | "airport" };

// Основной источник: почасовой расчёт Норвежского метеоинститута для площади Ала-Тоо. Лицензия CC BY 4.0: ссылка на источник стоит в подвале.
// По их правилам сайт представляется в User-Agent и не спрашивает чаще, чем разрешает заголовок Expires
const CITY = "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=42.8757&lon=74.6036&altitude=770";
// Запасной: наблюдения аэропорта «Манас» (сводка METAR, каждые полчаса). Открытые данные, без ключа
const AIRPORT = "https://aviationweather.gov/api/data/metar?ids=UCFM&format=json&hours=3";
const MINUTE = 60_000;
/** Старше трёх часов — уже не «сейчас», такую погоду не показываем */
const MAX_AGE = 180 * MINUTE;

type Metar = { obsTime: number; temp: number | null; wspd: number | null; wxString?: string | null; cover?: string | null };

function describe(wx: string, cover: string): Pick<Weather, "kind" | "power" | "label"> {
  // VC — «в окрестностях», BL и DR — ветер поднимает старый снег: это не погода над городом
  const codes = wx.split(/\s+/).filter((c) => c && !/^(VC|BL|DR)/.test(c));
  const find = (re: RegExp) => codes.find((c) => re.test(c));
  const force = (c: string) => (c.startsWith("+") ? 3 : c.startsWith("-") ? 1 : 2);
  const named = (c: string, names: [string, string, string]) => ({ power: force(c), label: names[force(c) - 1] }) as const;

  const storm = find(/TS/);
  if (storm) return { kind: "storm", power: force(storm), label: "Гроза" };
  const snow = find(/SN|SG|PL|GS|IC/);
  if (snow) return /RA|DZ/.test(snow) ? { kind: "snow", power: force(snow), label: "Мокрый снег" } : { kind: "snow", ...named(snow, ["Небольшой снег", "Снег", "Сильный снег"]) };
  const rain = find(/RA|DZ|GR/);
  if (rain) return { kind: "rain", ...named(/DZ/.test(rain) ? "-DZ" : rain, ["Небольшой дождь", "Дождь", "Сильный дождь"]) };
  const fog = find(/FG/);
  if (fog) return /^(BC|MI|PR)/.test(fog) ? { kind: "mist", power: 2, label: "Местами туман" } : { kind: "fog", power: 2, label: "Туман" };
  if (find(/BR|HZ|FU|DU|SA/)) return { kind: "mist", power: 1, label: "Дымка" };
  if (/OVC|OVX/.test(cover)) return { kind: "overcast", power: 2, label: "Пасмурно" };
  if (/BKN/.test(cover)) return { kind: "overcast", power: 1, label: "Облачно" };
  if (/FEW|SCT/.test(cover)) return { kind: "clouds", power: 1, label: "Малооблачно" };
  return { kind: "clear", power: 1, label: "Ясно" };
}

/** Условное обозначение MET Norway: «lightsnowshowers_day», «heavyrainandthunder», «fog»… */
function describeCity(symbol: string, cloud: number): Pick<Weather, "kind" | "power" | "label"> | null {
  const code = symbol.split("_")[0];
  const power = code.startsWith("light") ? 1 : code.startsWith("heavy") ? 3 : 2;
  if (code.endsWith("thunder")) return { kind: "storm", power, label: "Гроза" };
  if (code.includes("sleet")) return { kind: "snow", power, label: "Мокрый снег" };
  if (code.includes("snow")) return { kind: "snow", power, label: ["Небольшой снег", "Снег", "Сильный снег"][power - 1] };
  if (code.includes("rain")) return { kind: "rain", power, label: ["Небольшой дождь", "Дождь", "Сильный дождь"][power - 1] };
  if (code === "fog") return { kind: "fog", power: 2, label: "Туман" };
  if (code === "cloudy") return cloud >= 95 ? { kind: "overcast", power: 2, label: "Пасмурно" } : { kind: "overcast", power: 1, label: "Облачно" };
  if (code === "partlycloudy") return { kind: "clouds", power: 1, label: "С прояснениями" };
  if (code === "fair") return { kind: "clouds", power: 1, label: "Малооблачно" };
  return code === "clearsky" ? { kind: "clear", power: 1, label: "Ясно" } : null;
}

/** Погода, действующая с часа from до часа to */
type Slot = { from: number; to: number; weather: Weather };
type Forecast = { properties: { timeseries: { time: string; data: { instant: { details: Record<string, number> }; next_1_hours?: { summary: { symbol_code: string } } } }[] } };

async function loadCity(): Promise<{ slots: Slot[]; next: number }> {
  const r = await fetch(CITY, { signal: AbortSignal.timeout(3000), cache: "no-store", headers: { "User-Agent": `CityCenterSite/1.0 ${SITE.url}` } });
  if (!r.ok) throw new Error(`ответ ${r.status}`);
  const slots: Slot[] = [];
  // Шести часов хватит, чтобы пережить короткий сбой источника
  for (const { time, data } of ((await r.json()) as Forecast).properties.timeseries.slice(0, 7)) {
    const d = data.instant.details;
    const sky = data.next_1_hours && describeCity(data.next_1_hours.summary.symbol_code, d.cloud_area_fraction);
    if (!sky || typeof d.air_temperature !== "number") continue;
    const from = Date.parse(time);
    slots.push({ from, to: from + 60 * MINUTE, weather: { ...sky, temp: Math.round(d.air_temperature), wind: Math.round(d.wind_speed ?? 0), source: "city" } });
  }
  if (!slots.some(isNow)) throw new Error("нет данных на текущий час");
  const expires = Date.parse(r.headers.get("expires") ?? "") || 0;
  return { slots, next: Math.max(expires, Date.now() + 10 * MINUTE) + Math.random() * 3 * MINUTE };
}

async function loadAirport(): Promise<{ slots: Slot[]; next: number }> {
  const r = await fetch(AIRPORT, { signal: AbortSignal.timeout(3000), cache: "no-store" });
  if (!r.ok) throw new Error(`ответ ${r.status}`);
  const m = ((await r.json()) as Metar[]).sort((a, b) => b.obsTime - a.obsTime)[0];
  if (!m || typeof m.temp !== "number") throw new Error("пустая сводка");
  const from = m.obsTime * 1000;
  const weather: Weather = { ...describe(m.wxString ?? "", m.cover ?? ""), temp: Math.round(m.temp), wind: Math.round((m.wspd ?? 0) * 0.514), source: "airport" };
  return { slots: [{ from, to: from + MAX_AGE, weather }], next: Date.now() + 10 * MINUTE };
}

let slots: Slot[] = [];
let checkAt = 0;
let loading: Promise<void> | null = null;
const isNow = (s: Slot) => s.from <= Date.now() && Date.now() < s.to;
const current = () => slots.find(isNow)?.weather ?? null;

async function load() {
  try {
    ({ slots, next: checkAt } = await loadCity());
    return;
  } catch (e) {
    console.error("Погода в центре не загрузилась:", (e as Error).message);
  }
  checkAt = Date.now() + 10 * MINUTE;
  // Прошлый расчёт для центра ещё действует: он лучше аэропорта
  if (current()?.source === "city") return;
  try {
    ({ slots, next: checkAt } = await loadAirport());
  } catch (e) {
    console.error("Погода из аэропорта не загрузилась:", (e as Error).message);
  }
}

/** Погода сейчас. Страница ждёт её, только если показать нечего, иначе обновляем в фоне */
export async function getWeather(): Promise<Weather | null> {
  if (Date.now() > checkAt) {
    loading ??= load().finally(() => { loading = null; });
    if (!current()) await loading;
  }
  return current();
}
