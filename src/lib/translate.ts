import { DISTRICTS } from "./site";
import { translit } from "./translit";

/** Перевод сайта. Тексты лежат в i18n/*.txt, после правки нужно запустить npm run i18n */
export const LANGS = [
  { code: "ru", short: "RU", name: "Русский" },
  { code: "ky", short: "KG", name: "Кыргызча" },
  { code: "en", short: "EN", name: "English" },
  { code: "tr", short: "TR", name: "Türkçe" },
  { code: "zh", short: "中文", name: "中文" },
  { code: "de", short: "DE", name: "Deutsch" },
  { code: "fr", short: "FR", name: "Français" },
  { code: "ar", short: "AR", name: "العربية" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];
export type Dictionary = { exact: Record<string, string>; patterns: string[][]; places: string[][]; names: string[] };

export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v);

const CYRILLIC = /[а-яёңөү]/i;
const NUMBER = "\\d+(?:[\\s\\u00a0\\u202f.,]\\d+)*";
const PLACE = /(^|[\s(])(ул\.|пр\.|б-р|мкр|ж\/м|с\.|трц|тц)(?=[\s,)]|$)/i;
const DISTRICT_SET = new Set<string>(DISTRICTS);
/** Улицы названы в родительном падеже («ул. Гоголя»), а на других языках нужно само имя */
const NAMES: Record<string, string> = { Гоголя: "Гоголь", Манаса: "Манас", Токтогула: "Токтогул", Датки: "Датка", Баатыра: "Баатыр", Горького: "Горький" };

/** Латинский текст и числа внутри арабского читаются слева направо */
const ltr = (s: string) => `\u2066${s}\u2069`;

function compile([source, target]: string[], flags = ""): [RegExp, string] {
  const body = source.replace(/[.+?^${}()|[\]\\/]/g, "\\$&").replace(/[#*]/g, (c) => (c === "#" ? `(${NUMBER})` : "(.+?)"));
  return [new RegExp(`^${body}$`, flags), target];
}

export type Translate = (text: string) => string;

export function createTranslator(lang: Lang, dict: Dictionary): Translate {
  const patterns = dict.patterns.map((p) => compile(p));
  const places = dict.places.map((p) => compile(p, "i"));
  const names = new Set(dict.names);
  const cache = new Map<string, string>();

  const latin = (s: string) => {
    if (lang === "ky" || !CYRILLIC.test(s)) return s;
    const out = translit(s, lang);
    return lang === "ar" ? ltr(out) : out;
  };
  const fill = (target: string, groups: string[], each: (s: string) => string) => target.replace(/\$(\d)/g, (_, n) => each(groups[Number(n) - 1]));

  const place = (s: string): string => {
    const known = dict.exact[s];
    if (known) return known;
    for (const cut of [" / ", ", "]) {
      const parts = s.split(cut);
      // Скобку не разрываем: «Джал (ул. А / ул. Б)»
      if (parts.length > 1 && parts.every((p) => p.split("(").length === p.split(")").length)) return parts.map(place).join(cut);
    }
    const brackets = s.match(/^(.*?) \((.+)\)$/);
    if (brackets) return `${place(brackets[1])} (${place(brackets[2])})`;
    for (const [re, target] of places) {
      const m = s.match(re);
      if (m) return fill(target, m.slice(1), place);
    }
    return latin(s.split(" ").map((w) => NAMES[w] ?? (lang === "ky" && w === "Чуй" ? "Чүй" : (lang === "ky" ? w.replace(/^Джал(?=$|-)/, "Жал") : w).replace(/(ов|ев|ин)а$/, "$1"))).join(" "));
  };

  const find = (s: string): string | undefined => {
    const known = dict.exact[s];
    if (known) return known;
    if (!CYRILLIC.test(s)) return lang === "ar" && /[a-z\d]/i.test(s) && /[^a-z\d]/i.test(s) && !/[\u0600-\u06ff\u2066]/.test(s) ? ltr(s) : undefined;
    if (names.has(s)) return latin(s);
    if (DISTRICT_SET.has(s)) return place(s);
    for (const [re, target] of patterns) {
      const m = s.match(re);
      if (m) return fill(target, m.slice(1), (g) => find(g) ?? place(g));
    }
    if (s.length <= 110 && PLACE.test(s)) return place(s);
    return undefined;
  };

  // «$1 754» в арабской строке иначе распадается на части
  const tidy = (s: string) => s.includes("\u2066") ? s.replace(/([$+])\u2066/g, "\u2066$1") : (lang === "ar" ? s.replace(/[$+]\d[\d\s.,]*\d|\d+(?:[\s\u00a0\u202f/]+\d+)+/g, ltr) : s);

  return (text) => {
    const hit = cache.get(text);
    if (hit !== undefined) return hit;
    const core = text.trim();
    const start = text.indexOf(core);
    const found = core && find(core.replace(/\s+/g, " "));
    const out = found ? text.slice(0, start) + tidy(found) + text.slice(start + core.length) : text;
    if (cache.size > 5000) cache.clear();
    cache.set(text, out);
    return out;
  };
}

const ATTRS = ["aria-label", "placeholder", "title", "alt"];
const SKIP = "script,style,noscript,textarea,[data-no-t]";

/** Переводит уже показанную страницу и всё, что появится на ней потом. Возвращает функцию, которая вернёт русский текст */
export function translatePage(t: Translate) {
  type Record_ = { src: string; out: string };
  const texts = new Map<Text, Record_>();
  const attrs = new Map<Element, Record<string, Record_>>();

  const doText = (n: Text) => {
    if (!n.nodeValue?.trim() || n.parentElement?.closest(SKIP)) return;
    const old = texts.get(n);
    if (old?.out === n.nodeValue) return;
    const src = n.nodeValue;
    const out = t(src);
    if (out === src) return void texts.delete(n);
    texts.set(n, { src, out });
    n.nodeValue = out;
  };
  const doAttr = (el: Element, name: string) => {
    const src = el.getAttribute(name);
    if (!src || el.closest("[data-no-t]")) return;
    const saved = attrs.get(el) ?? {};
    if (saved[name]?.out === src) return;
    const out = t(src);
    if (out === src) return void delete saved[name];
    saved[name] = { src, out };
    attrs.set(el, saved);
    el.setAttribute(name, out);
  };
  const walk = (root: Node) => {
    if (root instanceof Text) return doText(root);
    if (!(root instanceof Element)) return;
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (it.nextNode()) doText(it.currentNode as Text);
    for (const el of [root, ...root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join())]) for (const a of ATTRS) if (el.hasAttribute(a)) doAttr(el, a);
  };

  walk(document.documentElement);
  const observer = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") doText(m.target as Text);
      else if (m.type === "attributes") doAttr(m.target as Element, m.attributeName!);
      else m.addedNodes.forEach(walk);
    }
    // Узлы, которых на странице больше нет, не держим в памяти
    if (texts.size > 4000) for (const n of texts.keys()) if (!n.isConnected) texts.delete(n);
    if (attrs.size > 2000) for (const el of attrs.keys()) if (!el.isConnected) attrs.delete(el);
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  return () => {
    observer.disconnect();
    texts.forEach((r, n) => { if (n.nodeValue === r.out) n.nodeValue = r.src; });
    attrs.forEach((all, el) => Object.entries(all).forEach(([a, r]) => { if (el.getAttribute(a) === r.out) el.setAttribute(a, r.src); }));
  };
}
