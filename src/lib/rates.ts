import "server-only";
import { USD_KGS_RATE } from "./site";
import { CURRENCIES, type Rates } from "./currencies";

// Доллар, евро, рубль, тенге и юань Нацбанк обновляет каждый день, лиру и дирхам — раз в неделю
const FEEDS = ["https://www.nbkr.kg/XML/daily.xml", "https://www.nbkr.kg/XML/weekly.xml"];
const HOUR = 3_600_000;

let saved: Rates | null = null;
let checkAt = 0;
let loading: Promise<Rates | null> | null = null;

async function load(): Promise<Rates | null> {
  try {
    const [daily, weekly] = await Promise.all(FEEDS.map(async (url, i) => {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(5000), next: { revalidate: 3600 } });
        if (!r.ok) throw new Error(`Нацбанк ответил ${r.status}`);
        return await r.text();
      } catch (e) {
        // Без недельного списка можно обойтись, без ежедневного нет
        if (i === 0) throw e;
        return "";
      }
    }));
    const values: Record<string, number> = {};
    for (const [, code, nominal, value] of (daily + weekly).matchAll(/ISOCode="([A-Z]{3})">\s*<Nominal>(\d+)<\/Nominal>[\s\S]*?<Value>([\d.,]+)<\/Value>/g)) {
      const v = Number(value.replace(",", ".")) / Number(nominal);
      if (v > 0 && CURRENCIES.some((c) => c.code === code)) values[code] = v;
    }
    // Защита от сбоя в источнике: доллар не может внезапно стоить вдвое больше или меньше
    if (!values.USD || values.USD < USD_KGS_RATE / 2 || values.USD > USD_KGS_RATE * 2) throw new Error("Странный курс доллара");
    saved = { date: daily.match(/Date="([\d.]+)"/)?.[1] ?? null, values };
    checkAt = Date.now() + HOUR;
  } catch (e) {
    console.error("Курс валют не загрузился:", (e as Error).message);
    checkAt = Date.now() + HOUR / 12;
  }
  return saved;
}

/** Официальный курс Нацбанка КР, сомов за единицу валюты. Если банк недоступен: последний известный, а его нет — запасной курс доллара из настроек */
export async function getRates(): Promise<Rates> {
  if (Date.now() > checkAt) {
    loading ??= load().finally(() => { loading = null; });
    if (!saved) await loading;
  }
  return saved ?? { date: null, values: { USD: USD_KGS_RATE } };
}
