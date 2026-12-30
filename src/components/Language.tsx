"use client";

import { usePathname } from "next/navigation";
import { createContext, Fragment, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createTranslator, isLang, LANGS, translatePage, type Dictionary, type Lang, type Translate } from "@/lib/translate";

export const LANG_KEY = "ala-too:lang";

const same: Translate = (s) => s;
const LanguageContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Translate }>({ lang: "ru", setLang: () => {}, t: same });
export const useLanguage = () => useContext(LanguageContext);

const LOAD: Record<Exclude<Lang, "ru">, () => Promise<{ default: unknown }>> = {
  ky: () => import("@/i18n/ky.json"),
  en: () => import("@/i18n/en.json"),
  tr: () => import("@/i18n/tr.json"),
  zh: () => import("@/i18n/zh.json"),
  de: () => import("@/i18n/de.json"),
  fr: () => import("@/i18n/fr.json"),
  ar: () => import("@/i18n/ar.json"),
};
const show = () => document.documentElement.classList.remove("i18n-wait");

/** Язык сайта: запоминает выбор посетителя и понимает ссылки вида ?lang=en. Админка всегда на русском */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const admin = usePathname().startsWith("/admin");
  const [lang, setLangState] = useState<Lang>("ru");
  const [ready, setReady] = useState<{ lang: Lang; t: Translate }>({ lang: "ru", t: same });
  const wanted = useRef<Lang>("ru");

  const setLang = useCallback(async (next: Lang) => {
    wanted.current = next;
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
    setLangState(next);
    try {
      const t = next === "ru" ? same : createTranslator(next, (await LOAD[next]()).default as Dictionary);
      if (wanted.current === next) setReady({ lang: next, t });
    } catch {
      // Словарь не загрузился (пропал интернет): остаёмся на прежнем языке
      if (wanted.current === next) setLangState(ready.lang);
      show();
    }
  }, [ready.lang]);

  useEffect(() => {
    const url = new URL(location.href);
    const fromLink = url.searchParams.get("lang");
    if (fromLink !== null) {
      url.searchParams.delete("lang");
      history.replaceState(history.state, "", url);
    }
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(LANG_KEY);
    } catch {}
    const first = isLang(fromLink) ? fromLink : saved;
    if (isLang(first) && first !== "ru") setLang(first);
    else if (first === "ru" && fromLink) setLang("ru");
    // Только при открытии сайта
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const active = admin ? "ru" : ready.lang;
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = active;
    root.dir = active === "ar" ? "rtl" : "ltr";
    if (active === "ru") return;
    const undo = translatePage(ready.t);
    show();
    return undo;
  }, [active, ready]);

  const value = useMemo(() => ({ lang, setLang, t: admin ? same : ready.t }), [lang, setLang, admin, ready]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/** Заголовок, слова которого поднимаются по очереди: переводится целиком, а не по словам */
export function Words({ text, className }: { text: string; className: string }) {
  const { t } = useLanguage();
  const title = t(text);
  const words = title.split(" ");
  return (
    <h2 key={title} data-no-t className={`words ${className}`}>
      {words.map((w, i) => (
        <Fragment key={i}><span style={{ ["--i" as string]: i }}>{w}</span>{i < words.length - 1 && " "}</Fragment>
      ))}
    </h2>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5.2 5 12.8 0 18M12 3c-5 5.2-5 12.8 0 18" /></svg>;
}

/** Кнопка с глобусом в шапке */
export function LanguageMenu({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = LANGS.find((l) => l.code === lang)!;
  return (
    <div ref={root} className={`relative ${className}`}>
      <button ref={button} type="button" aria-label="Язык сайта" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex h-10 items-center gap-1.5 rounded-full px-2 text-sm font-semibold transition hover:text-brand-500">
        <GlobeIcon className="h-[22px] w-[22px]" />
        <span data-no-t className="max-[374px]:hidden">{current.short}</span>
      </button>
      {open && (
        <div className="absolute end-0 top-full mt-2 w-48 animate-drop rounded-2xl border border-graphite-900/10 bg-white p-2 text-graphite-900 shadow-soft">
          <LanguageList onPick={() => { setOpen(false); button.current?.focus(); }} />
        </div>
      )}
    </div>
  );
}

export function LanguageList({ grid = false, onPick }: { grid?: boolean; onPick?: () => void }) {
  const { lang, setLang } = useLanguage();
  return (
    <ul data-no-t className={grid ? "grid grid-cols-2 gap-2" : ""}>
      {LANGS.map((l) => (
        <li key={l.code}>
          <button
            type="button"
            lang={l.code}
            aria-current={l.code === lang || undefined}
            onClick={() => { setLang(l.code); onPick?.(); }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[15px] font-medium transition ${grid ? "border border-graphite-900/10" : ""} ${l.code === lang ? "bg-brand-500 text-white" : "hover:bg-mist-100"}`}
          >
            {l.name}
            {l.code === lang && <span aria-hidden>✓</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
