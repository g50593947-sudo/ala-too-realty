"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { AiResult } from "@/lib/ai-search";
import { parseVoiceQuery } from "@/lib/voice-query";
import { useLanguage } from "./Language";
import { Price } from "./Price";
import { PropertyMeta } from "./PropertyCard";
import { Tunduk } from "./Tunduk";
import { ArrowIcon, CloseIcon, PinIcon, SparkIcon } from "./icons";

const EXAMPLES = ["Нас четверо, ищем трёхкомнатную до 150 тысяч долларов", "Недорогая квартира с ремонтом и мебелью", "Сниму квартиру на длительный срок"];

type State = { step: "ask" } | { step: "think" } | { step: "done"; result: AiResult } | { step: "error"; text: string; query: string };

/** ИИ-поиск. Кнопка появляется, только если на сервере подключён ключ */
export function AiSearch({ className = "" }: { className?: string }) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const request = useRef<AbortController | null>(null);
  const [on, setOn] = useState(false);
  const [q, setQ] = useState("");
  const [state, setState] = useState<State>({ step: "ask" });

  useEffect(() => {
    let alive = true;
    fetch("/api/ai-poisk").then((r) => r.json()).then((d: { on: boolean }) => alive && setOn(d.on)).catch(() => {});
    return () => {
      alive = false;
      request.current?.abort();
    };
  }, []);
  if (!on) return null;

  const ask = async (text: string) => {
    const query = text.trim();
    if (query.length < 3) return field.current?.focus();
    request.current?.abort();
    const abort = new AbortController();
    request.current = abort;
    setQ(query);
    setState({ step: "think" });
    try {
      const r = await fetch("/api/ai-poisk", { method: "POST", signal: abort.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: query, lang }) });
      if (!r.ok) throw new Error(String(r.status));
      const result: AiResult = await r.json();
      if (request.current === abort) setState({ step: "done", result });
    } catch (e) {
      if (abort.signal.aborted || request.current !== abort) return;
      const limit = e instanceof Error && e.message === "429";
      setState({ step: "error", query, text: limit ? "Слишком много запросов. Подождите минуту или откройте обычный поиск." : "ИИ сейчас не отвечает. Откройте обычный поиск: он понимает простые запросы." });
    }
  };

  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={`group flex w-full animate-fade-up items-center gap-3 rounded-2xl bg-graphite-950 p-2.5 text-start text-white shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift active:scale-[.99] md:rounded-full ${className}`}>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-500 transition duration-500 group-hover:rotate-45"><SparkIcon className="h-6 w-6" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">ИИ-поиск</span>
          <span className="block text-sm text-white/75">Напишите своими словами, что ищете</span>
        </span>
        <ArrowIcon className="me-3 h-5 w-5 shrink-0 text-white/70" />
      </button>

      <dialog
        ref={dialog}
        onClose={() => {
          request.current?.abort();
          setState((s) => (s.step === "think" ? { step: "ask" } : s));
        }}
        onClick={(e) => e.target === e.currentTarget && close()}
        aria-label="ИИ-поиск"
        className="ask max-h-[92dvh] w-[min(94vw,640px)] overflow-hidden rounded-[28px] bg-white p-0 text-graphite-900 shadow-lift"
      >
        <div className="flex max-h-[92dvh] flex-col">
          <div className="relative shrink-0 overflow-hidden bg-graphite-950 p-5 text-white sm:p-7">
            <Tunduk className="pointer-events-none absolute -end-16 -top-20 h-56 w-56 text-white/10" />
            <button type="button" onClick={close} aria-label="Закрыть" className="absolute end-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:rotate-90 hover:bg-white/20"><CloseIcon className="h-5 w-5" /></button>
            <p className="pe-12 font-serif text-3xl">Что вы ищете?</p>
            <p className="mt-1 pe-8 text-white/75">ИИ подберёт варианты из наших объектов.</p>
            <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="relative mt-4 rounded-2xl bg-white p-2 text-graphite-900">
              <textarea
                ref={field}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    ask(q);
                  }
                }}
                rows={2}
                maxLength={300}
                autoFocus
                aria-label="Опишите, что ищете"
                placeholder="Например: светлая двушка до 90 тысяч"
                className="block w-full resize-none bg-transparent px-3 py-2 text-[17px] outline-none placeholder:text-graphite-400"
              />
              <button type="submit" disabled={state.step === "think" || q.trim().length < 3} className="btn-brand w-full !py-3 disabled:opacity-50 sm:ms-auto sm:flex sm:w-auto">
                <SparkIcon className={`h-5 w-5 ${state.step === "think" ? "ai-think" : ""}`} />
                <span>{state.step === "think" ? "Подбираю…" : "Подобрать"}</span>
              </button>
            </form>
          </div>

          <div aria-live="polite" aria-busy={state.step === "think"} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
            {state.step === "ask" && (
              <>
                <p className="text-sm font-semibold text-graphite-500">Например:</p>
                <ul className="mt-3 grid gap-2">
                  {EXAMPLES.map((x) => (
                    <li key={x}><button type="button" onClick={() => ask(t(x))} className="w-full rounded-2xl bg-mist-100 px-4 py-3 text-start transition hover:bg-mist-200 active:scale-[.98]">{x}</button></li>
                  ))}
                </ul>
              </>
            )}
            {state.step === "think" && (
              <div aria-hidden className="grid gap-3">
                {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-mist-100" style={{ animationDelay: `${i * 150}ms` }} />)}
              </div>
            )}
            {state.step === "error" && (
              <div className="animate-fade-up">
                <p className="text-lg">{state.text}</p>
                <button type="button" onClick={() => { close(); router.push(`/katalog?${parseVoiceQuery(state.query)}`); }} className="btn-brand mt-5">Открыть обычный поиск</button>
              </div>
            )}
            {state.step === "done" && (
              <div className="animate-fade-up">
                <p data-no-t dir="auto" className="whitespace-pre-line text-[17px] leading-relaxed">{state.result.answer}</p>
                {state.result.items.length > 0 && (
                  <>
                    <p className="mt-5 text-sm font-semibold text-graphite-500">{state.result.exact ? "Подходят" : "Похожие варианты"}</p>
                    <ul className="mt-3 grid grid-cols-1 gap-3">
                      {state.result.items.map((p) => (
                        <li key={p.id}>
                          <Link href={`/obekty/${p.slug}`} onClick={close} className="group/i flex gap-4 rounded-2xl p-2 ring-1 ring-graphite-900/10 transition hover:shadow-card hover:ring-brand-500/60">
                            <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-mist-200 sm:h-28 sm:w-36">
                              {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="144px" className="object-cover transition duration-700 group-hover/i:scale-110" />}
                            </span>
                            <div className="min-w-0 flex-1 py-1">
                              <Price p={p} showSecondary={false} className="text-lg font-bold tabular-nums" />
                              <span className="mt-0.5 line-clamp-2 block font-medium leading-snug">{p.title}</span>
                              <span className="mt-1 flex items-center gap-1.5 text-sm text-graphite-500"><PinIcon className="h-4 w-4 shrink-0 text-brand-600" /><span className="truncate">{p.district}</span></span>
                              <PropertyMeta p={p} className="mt-1.5 max-sm:hidden" />
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/podbor" onClick={close} className="btn-brand">Оставить заявку</Link>
                  <Link href="/katalog" onClick={close} className="btn-outline">Весь каталог</Link>
                </div>
              </div>
            )}
            <p className="mt-6 text-sm text-graphite-500">ИИ может ошибаться: детали уточняйте у риелтора. Не пишите здесь телефон и другие личные данные. <Link href="/politika" onClick={close} className="text-brand-700 underline">Подробнее</Link></p>
          </div>
        </div>
      </dialog>
    </>
  );
}
