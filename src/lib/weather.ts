import "server-only";

export type WeatherKind = "clear" | "clouds" | "overcast" | "mist" | "fog" | "rain" | "snow" | "storm";
/** power: 1 слабый, 2 обычный, 3 сильный; wind — м/с */
export type Weather = { kind: WeatherKind; power: 1 | 2 | 3; label: string; temp: number; wind: number };

// Наблюдения метеостанции аэропорта «Манас» (сводка METAR, каждые полчаса). Открытые данные, без ключа
const FEED = "https://aviationweather.gov/api/data/metar?ids=UCFM&format=json&hours=3";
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

let saved: { at: number; weather: Weather } | null = null;
let checkAt = 0;
let loading: Promise<void> | null = null;

async function load() {
  try {
    const r = await fetch(FEED, { signal: AbortSignal.timeout(3000), cache: "no-store" });
    if (!r.ok) throw new Error(`ответ ${r.status}`);
    const m = ((await r.json()) as Metar[]).sort((a, b) => b.obsTime - a.obsTime)[0];
    if (!m || typeof m.temp !== "number") throw new Error("пустая сводка");
    saved = {
      at: m.obsTime * 1000,
      weather: { ...describe(m.wxString ?? "", m.cover ?? ""), temp: Math.round(m.temp), wind: Math.round((m.wspd ?? 0) * 0.514) },
    };
    checkAt = Date.now() + 10 * MINUTE;
  } catch (e) {
    console.error("Погода не загрузилась:", (e as Error).message);
    checkAt = Date.now() + 5 * MINUTE;
  }
}

/** Погода сейчас. Страница ждёт её только в самый первый раз, потом обновляем в фоне */
export async function getWeather(): Promise<Weather | null> {
  if (Date.now() > checkAt) {
    loading ??= load().finally(() => { loading = null; });
    if (!saved || Date.now() - saved.at > MAX_AGE) await loading;
  }
  return saved && Date.now() - saved.at < MAX_AGE ? saved.weather : null;
}
