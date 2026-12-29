import { DISTRICTS } from "./site";

/** Превращает сказанную фразу в параметры каталога: «двухкомнатная в Джале до 90 тысяч долларов» → tip, komnaty, rayon, cenaDo */

const GENERIC = new Set("мкр ж д м с ул пр б р трц тц рынок базар парк городок жилгородок коттеджный i".split(" "));
const QUALIFIERS = ["верхн", "нижн", "средн"];
/** Окончания, с которыми название района может прозвучать: «в Джале», «на Ошском» */
const ENDING = /^(а|е|и|о|у|ы|я|ю|й|ь|ом|ем|ой|ей|ам|ах|ая|ий|ый|ое|ого|ому|ым|им|ую|ия|ии|ию|ией|ю)?$/;

const WORD_NUM: Record<string, number> = {
  один: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10, одиннадцать: 11, двенадцать: 12, пятнадцать: 15,
  двадцать: 20, тридцать: 30, сорок: 40, пятьдесят: 50, шестьдесят: 60, семьдесят: 70, восемьдесят: 80, девяносто: 90,
  сто: 100, двести: 200, триста: 300, четыреста: 400, пятьсот: 500, шестьсот: 600, семьсот: 700, восемьсот: 800, девятьсот: 900,
  пяти: 5, десяти: 10, двадцати: 20, тридцати: 30, сорока: 40, пятидесяти: 50, шестидесяти: 60, семидесяти: 70, восьмидесяти: 80, девяноста: 90, ста: 100, двухсот: 200, трехсот: 300, пятисот: 500,
};
const ORDINAL: [RegExp, number][] = [
  [/^одиннадцат(ый|ом|ого)$/, 11], [/^двенадцат(ый|ом|ого)$/, 12], [/^десят(ый|ом|ого)$/, 10], [/^трет(ий|ьем|ьего)$/, 3], [/^четверт(ый|ом|ого)$/, 4], [/^пят(ый|ом|ого)$/, 5],
  [/^шест(ой|ом|ого)$/, 6], [/^седьм(ой|ом|ого)$/, 7], [/^восьм(ой|ом|ого)$/, 8], [/^девят(ый|ом|ого)$/, 9], [/^перв(ый|ом|ого)$/, 1], [/^втор(ой|ом|ого)$/, 2],
];
const ROOMS: [RegExp, string][] = [
  [/студи/, "0"], [/\bоднушк|\bодно ?комнат|\b1 ?(но |х )?комн/, "1"], [/\bдвушк|\bдвух ?комнат|\b2 ?(х |ух )?комн/, "2"], [/\bтр[её]шк|\bтр[её]х ?комнат|\b3 ?(х |ех )?комн/, "3"],
  [/\bчетыр[её]х ?комнат|\b4 ?(х |ех )?комн/, "4"], [/\bпяти ?комнат|\b5 ?(ти )?комн/, "5"], [/\bшести ?комнат|\b6 ?(ти )?комн/, "6"],
];

// \b в JS не знает кириллицу, поэтому границу слова задаём сами
const re = (r: RegExp) => new RegExp(r.source.replace(/\\b/g, "(?<![а-яa-z0-9])"), "g");
const has = (t: string, r: RegExp) => re(r).test(t);

function normalize(s: string) {
  let t = s.toLowerCase().replace(/ё/g, "е").replace(/\$/g, " долларов ").replace(/(\d)[\s\u00a0](?=\d{3}(\D|$))/g, "$1").replace(/(\d)[.,](\d)/g, "$1.$2");
  t = t.replace(/[^а-яa-z0-9.]+/g, " ").replace(/\.(?!\d)/g, " ");
  const out: string[] = [];
  let sum = 0;
  let open = false;
  const flush = () => { if (open) out.push(String(sum)); sum = 0; open = false; };
  for (const w of t.split(/\s+/).filter(Boolean)) {
    const n = WORD_NUM[w];
    if (n) {
      // «девяносто пять» складываем, «два три» — это разные числа
      if (open && !(sum % 100 === 0 ? n < 100 : sum % 10 === 0 && n < 10)) flush();
      sum += n;
      open = true;
      continue;
    }
    flush();
    out.push(String(ORDINAL.find(([r]) => r.test(w))?.[1] ?? w));
  }
  flush();
  return out.join(" ");
}

const stem = (t: string) => (t.length > 3 ? t.replace(/[аеиоуыэюяйь]{1,2}$/, "") : t.replace(/(?<=..)[йья]$/, ""));
// «Асанбай» → «в Асанбае»: пробуем отбросить и одну букву, и две
const sounds = (word: string, token: string) =>
  [stem(token), token.replace(/[аеиоуыэюяйь]$/, ""), token].some((s) => s.length > 1 && word.startsWith(s) && ENDING.test(word.slice(s.length)));

function matchDistricts(text: string) {
  const words = text.split(" ");
  const asked = QUALIFIERS.filter((q) => words.some((w) => w.startsWith(q)));
  const used = new Set<number>();
  const match = (part: string) => {
    const all = part.toLowerCase().replace(/ё/g, "е").replace(/[^а-яa-z0-9]+/g, " ").split(" ").filter((w) => w && !GENERIC.has(w));
    const digits = all.filter((w) => /^\d+$/.test(w));
    const quals = QUALIFIERS.filter((q) => all.some((w) => w.startsWith(q)));
    const names = all.filter((w) => !/^\d+$/.test(w) && !QUALIFIERS.some((q) => w.startsWith(q)));
    if (!names.length) {
      // «12 микрорайон»
      const i = words.findIndex((w, k) => w === digits[0] && /^(мкр|микро)/.test((words[k + 1]?.length <= 2 ? words[k + 2] : words[k + 1]) ?? ""));
      if (i < 0) return false;
      used.add(i);
      return true;
    }
    const at = names.map((n) => words.findIndex((w) => sounds(w, n)));
    if (at.some((i) => i < 0)) return false;
    if (asked.length && !asked.some((q) => quals.includes(q))) return false;
    // Назвали номер («Джал 29») — берём только его, не назвали — все части района
    const last = Math.max(...at);
    const next = words[last + 1];
    const named = next && /^\d{1,2}$/.test(next) && !/^(х|ух|ех|ти|комн|этаж|квартир|мкр|тыс|сом|долл)/.test(words[last + 2] ?? "") ? next : null;
    if (named && digits.length ? !digits.includes(named) : named && !digits.length) return false;
    at.forEach((i) => used.add(i));
    if (named) used.add(last + 1);
    return true;
  };
  const found = DISTRICTS.filter((d) => {
    const [main, alias] = d.split("(");
    return match(main) || (!!alias && !/ул\.|пр\.|\d/.test(alias) && match(alias));
  });
  return { found: found as string[], used };
}

export function parseVoiceQuery(phrase: string): URLSearchParams {
  const q = new URLSearchParams();
  let text = normalize(phrase);

  // Комнаты
  const rooms = ROOMS.filter(([r]) => has(text, r)).map(([, v]) => v);
  const flat = rooms.length > 0 || /квартир/.test(text);

  // Категория
  const daily = /посуточ|на сутки|на ночь|на день/.test(text);
  const rent = /аренд|снять|сниму|снимать|сдает|сдам|съем|на месяц|долгосроч/.test(text);
  const house = /(^| )(дом|дома|домик|домов|особняк|коттедж[а-я]*)( |$)/.test(text) && !/квартир|студи|ушк/.test(text);
  const tip = daily ? "posutochno"
    : /участ|сотк|соток|земл/.test(text) && !house ? "uchastki"
    : /коммерч|офис|магазин|помещени|склад/.test(text) ? "kommercheskaya"
    : rent ? (house ? "arenda-domov" : "arenda-kvartir")
    : /новостро|застройщик/.test(text) ? "novostroyki"
    : house ? "doma" : flat ? "kvartiry" : "";
  if (tip) q.set("tip", tip);
  rooms.forEach((r) => q.append("komnaty", r));

  // Район
  const { found, used } = matchDistricts(text);
  found.forEach((d) => q.append("rayon", d));
  text = text.split(" ").filter((_, i) => !used.has(i)).join(" ");

  // Этаж
  if (/не (на )?1 этаж/.test(text)) q.set("nePervyy", "1");
  if (/не (на )?последн/.test(text)) q.set("nePosledniy", "1");
  text = text.replace(/не (на )?1 этаж[а-я]*/g, " ");
  const floor = text.match(/(?:^| )(\d{1,2}) (?:м |й )?этаж(?!н)/);
  if (floor) q.append("etazh", String(Math.min(30, Number(floor[1]))));
  text = text.replace(/\d{1,2} (м |й )?этаж[а-я]*/g, " ");

  // «от 50 до 80 тысяч» — единица относится к обоим числам
  text = text.replace(/от (\d+(?:\.\d+)?) до (\d+(?:\.\d+)?) (тыс[а-я]*|миллион[а-я]*|млн|кв|квадрат[а-я]*|метр[а-я]*)/g, "от $1 $3 до $2 $3");

  // Площадь
  text = text.replace(/(от|до|больше|меньше|не меньше|не больше)? ?(\d+(?:\.\d+)?) (кв|квадрат[а-я]*|метр[а-я]*|м2)( метр[а-я]*)?/g, (_, how: string, n: string) => {
    q.set(/^(до|меньше|не больше)$/.test(how ?? "") ? "ploshchadDo" : "ploshchadOt", n);
    return " ";
  });
  text = text.replace(/\d+ ?(х |ух |ех |ти |но )?комн[а-я]*/g, " ").replace(/\d+ (сотк|соток)[а-я]*/g, " ");

  // Цена: у аренды по умолчанию сомы, у продажи — доллары
  const isRent = daily || rent;
  let currency = /доллар|бакс|usd/.test(text) ? "usd" : /(^| )сом/.test(text) ? "kgs" : "";
  const price = /(от|до|за|дешевле|дороже|не дороже|максимум|минимум|бюджет)? ?(\d+(?:\.\d+)?) ?(тыс[а-я]*|миллион[а-я]*|млн)?/g;
  for (const m of text.matchAll(price)) {
    if (!m[1] && !m[3] && !currency) continue;
    let n = Number(m[2]) * (/^тыс/.test(m[3] ?? "") ? 1_000 : m[3] ? 1_000_000 : 1);
    if (!isRent && !m[3] && n < 1000) n *= 1000; // «до 90» при покупке — это 90 тысяч
    currency ||= isRent ? (n >= 3000 ? "kgs" : "usd") : n >= 3_000_000 ? "kgs" : "usd";
    q.set(/^(от|дороже|минимум)$/.test(m[1] ?? "") ? "cenaOt" : "cenaDo", String(Math.round(n)));
  }
  if (currency && (q.has("cenaOt") || q.has("cenaDo"))) q.set("valyuta", currency);

  // Мебель и ремонт
  if (/без мебели|пуст(ая|ую)/.test(text)) q.append("mebel", "Без мебели");
  else if (/мебел|меблир/.test(text)) ["С мебелью полностью", "С мебелью частично"].forEach((v) => q.append("mebel", v));
  if (/евроремонт|евро ремонт/.test(text)) q.append("remont", "Евроремонт");
  if (/самоотделк|(^| )псо( |$)/.test(text)) q.append("remont", "ПСО (под самоотделку)");
  if (/элитк/.test(text)) q.append("seriya", "Элитка");
  if (/дешев(ый|ые|ая|ую|ле)|недорог/.test(text) && !q.has("cenaDo")) q.set("sort", "price_asc");

  // Ориентир: «на Киевской», «рядом со школой», «с видом на горы»
  const place = text.match(/(?:на улице|по улице|улица|рядом со?|возле|около|видом на|жк|на) ([а-я]{3,})(?= |$)/);
  if (place && !/^(сутк|день|ночь|месяц|последн|продаж|улиц|этаж|аренд|долг)/.test(place[1])) q.set("q", stem(place[1]));

  // Ничего не поняли — ищем фразу как обычный текст
  if (![...q.keys()].length && phrase.trim()) q.set("q", phrase.trim());
  return q;
}
