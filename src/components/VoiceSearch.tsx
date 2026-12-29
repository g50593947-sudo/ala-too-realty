"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { parseVoiceQuery } from "@/lib/voice-query";
import { Tunduk } from "./Tunduk";
import { CloseIcon, MicIcon } from "./icons";

// В TypeScript нет готовых типов для распознавания речи, описываем только нужное
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
};
type SpeechWindow = { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const engine = () => (window as unknown as SpeechWindow).SpeechRecognition ?? (window as unknown as SpeechWindow).webkitSpeechRecognition;

const EXAMPLES = ["Двухкомнатная квартира в Джале", "Снять квартиру до 35 тысяч сом", "Дом в Кок-Жаре с мебелью"];
const ERRORS: Record<string, string> = {
  "not-allowed": "Нет доступа к микрофону. Разрешите его для этого сайта в настройках браузера.",
  "service-not-allowed": "Здесь голосовой ввод недоступен. Откройте сайт в Safari или Chrome.",
  "audio-capture": "Микрофон не найден.",
  network: "Нет связи со службой распознавания. Проверьте интернет.",
};

/** Кнопка с микрофоном. Если браузер не умеет распознавать речь, кнопки просто нет */
export function VoiceSearch({ className = "" }: { className?: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const rec = useRef<Recognition | null>(null);
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<"listen" | "found" | "error">("listen");
  const [heard, setHeard] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setSupported(!!engine());
    return () => rec.current?.abort();
  }, []);
  if (!supported) return null;

  const stop = () => {
    const r = rec.current;
    rec.current = null;
    r?.abort();
  };

  const go = (phrase: string) => {
    stop();
    setHeard(phrase);
    setState("found");
    // Небольшая пауза, чтобы человек успел увидеть, что его поняли
    setTimeout(() => {
      dialog.current?.close();
      router.push(`/katalog?${parseVoiceQuery(phrase)}`);
    }, 900);
  };

  const listen = () => {
    stop();
    const Engine = engine();
    if (!Engine) return;
    setHeard("");
    setState("listen");
    if (!dialog.current?.open) dialog.current?.showModal();
    const r = new Engine();
    rec.current = r;
    r.lang = "ru-RU";
    r.interimResults = true;
    let text = "";
    let failed = "";
    r.onresult = (e) => {
      text = Array.from(e.results, (x) => x[0].transcript).join(" ").trim();
      setHeard(text);
    };
    r.onerror = (e) => (failed = e.error);
    r.onend = () => {
      if (rec.current !== r) return; // окно закрыли или начали заново
      rec.current = null;
      if (text) return go(text);
      setMessage(ERRORS[failed] ?? "Не расслышали. Нажмите на микрофон и скажите ещё раз.");
      setState("error");
    };
    try {
      r.start();
    } catch {
      rec.current = null;
      setMessage(ERRORS["service-not-allowed"]);
      setState("error");
    }
  };

  return (
    <>
      <button type="button" onClick={listen} aria-label="Голосовой поиск" title="Голосовой поиск" className={`mic grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500 text-white transition hover:scale-110 hover:bg-brand-600 active:scale-90 ${className}`}>
        <MicIcon className="h-5 w-5" />
      </button>
      <dialog
        ref={dialog}
        onClose={stop}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        aria-label="Голосовой поиск"
        className="ask w-[min(92vw,460px)] overflow-hidden rounded-[32px] bg-graphite-950 p-0 text-center text-white shadow-lift"
      >
        <div className="aurora p-7 sm:p-9">
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Закрыть" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:rotate-90 hover:bg-white/20"><CloseIcon className="h-5 w-5" /></button>
          <div className={`relative mx-auto grid h-52 w-52 place-items-center ${state === "listen" ? "is-listening" : ""}`}>
            <Tunduk className={`absolute inset-0 h-full w-full transition duration-700 ${state === "error" ? "text-white/25" : "text-sun"}`} />
            <span className="wave" /><span className="wave [animation-delay:-.8s]" />
            <button type="button" onClick={listen} disabled={state !== "error"} aria-label="Сказать ещё раз" className="relative grid h-24 w-24 place-items-center rounded-full bg-brand-500 shadow-lift transition enabled:hover:scale-110">
              <MicIcon className="h-10 w-10" />
            </button>
          </div>
          <div aria-live="polite" className="mt-5 min-h-[5.5rem]">
            <p className="font-serif text-3xl">{state === "listen" ? "Говорите, слушаю" : state === "found" ? "Ищу для вас" : "Попробуем ещё раз?"}</p>
            <p key={state} className="mt-2 animate-fade text-lg text-white/75">{state === "error" ? message : heard ? `«${heard}»` : "Например:"}</p>
          </div>
          {state !== "found" && !heard && (
            <ul className="mt-1 grid gap-2">
              {EXAMPLES.map((x, i) => (
                <li key={x} className="animate-fade-up" style={{ animationDelay: `${i * 90}ms` }}>
                  <button type="button" onClick={() => go(x)} className="w-full rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm transition hover:border-brand-400 hover:bg-white/10 active:scale-95">«{x}»</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
