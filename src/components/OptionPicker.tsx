"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "./Language";
import { SearchIcon } from "./icons";

export type PickerOption = { value: string; label: string };

type Props = {
  name: string;
  title: string;
  placeholder: string;
  options: readonly PickerOption[];
  defaultValue?: string[];
  /** Количество объектов у варианта; пустые варианты бледнее и стоят ниже */
  counts?: Record<string, number>;
  /** Можно выбрать только один вариант (для админки) */
  single?: boolean;
  /** Плитка вместо списка: удобно для этажей */
  grid?: boolean;
  id?: string;
  invalid?: boolean;
  buttonClass?: string;
};

/** Выбор из списка с поиском: на телефоне — шторка снизу, на компьютере — выпадающее окно */
export function OptionPicker({ name, title, placeholder, options, defaultValue = [], counts, single, grid, id, invalid, buttonClass = "field" }: Props) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(defaultValue);
  const [query, setQuery] = useState("");
  const [alignRight, setAlignRight] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery("");
    buttonRef.current?.focus();
  };
  const toggle = (v: string) => {
    if (single) {
      setSelected([v]);
      close();
    } else setSelected((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  };

  const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");
  const words = norm(query).split(/\s+/).filter(Boolean);
  let shown = options.filter((o) => words.every((w) => norm(`${o.label} ${t(o.label)}`).includes(w)));
  // В длинных списках сначала показываем то, что есть в продаже
  if (counts && !grid && options.length > 20) shown = [...shown.filter((o) => counts[o.value]), ...shown.filter((o) => !counts[o.value])];

  const labels = selected.map((v) => options.find((o) => o.value === v)?.label ?? v);
  const text = labels.length > 2 ? `Выбрано: ${labels.length}` : labels.map(t).join(", ");

  return (
    <div ref={rootRef} className="relative">
      {selected.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-label={`${title}: ${text || placeholder}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        data-invalid={invalid || undefined}
        onClick={() => {
          // У правого края экрана открываем окно влево, чтобы оно не вылезало
          const { left, right } = buttonRef.current!.getBoundingClientRect();
          const rtl = document.documentElement.dir === "rtl";
          setAlignRight(rtl ? right > 336 : left + 336 > document.documentElement.clientWidth);
          setOpen((v) => !v);
        }}
        className={`${buttonClass} flex items-center justify-between gap-2 text-start data-[invalid]:border-red-400`}
      >
        <span className={`truncate ${text ? "" : "text-graphite-500"}`}>{text || placeholder}</span>
        <svg viewBox="0 0 20 20" aria-hidden className={`h-4 w-4 shrink-0 transition ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m5 7.5 5 5 5-5" /></svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-[60] animate-fade bg-graphite-950/50 sm:hidden" onClick={close} aria-hidden />
          <div
            id={panelId}
            role="dialog"
            aria-label={title}
            className={`fixed inset-x-0 bottom-0 z-[61] flex animate-sheet sm:animate-drop max-h-[80dvh] flex-col rounded-t-3xl bg-white shadow-soft sm:absolute sm:bottom-auto sm:top-full sm:z-30 sm:mt-2 sm:max-h-[420px] sm:w-full sm:min-w-[320px] sm:rounded-2xl sm:border sm:border-graphite-900/10 ${alignRight ? "sm:left-auto sm:right-0" : "sm:left-0 sm:right-auto"}`}
          >
            <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-4">
              <p className="font-semibold">{title}</p>
              {!single && (
                <button type="button" onClick={() => setSelected([])} disabled={!selected.length} className="py-1 text-sm font-semibold text-brand-700 disabled:opacity-40">Очистить</button>
              )}
            </div>
            {options.length > 12 && !grid && (
              <label className="relative mx-5 mb-2 block">
                <span className="sr-only">Поиск: {title}</span>
                <SearchIcon className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-400" />
                {/* 16px на телефоне, иначе iPhone увеличивает страницу при вводе */}
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    if (words.length && shown[0]) toggle(shown[0].value);
                  }}
                  placeholder="Я ищу…"
                  className="field !py-2.5 !ps-10 !text-base sm:!text-sm"
                />
              </label>
            )}
            <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-2 ${grid ? "grid grid-cols-5 content-start gap-2 px-5 pt-1" : ""}`}>
              {shown.map((o) => {
                const on = selected.includes(o.value);
                const n = counts?.[o.value] ?? 0;
                const dim = counts && !n && !on;
                return grid ? (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(o.value)}
                    className={`rounded-xl border px-2 py-2.5 text-sm font-medium transition ${o.label.length > 3 ? "col-span-2" : ""} ${on ? "border-graphite-900 bg-graphite-900 text-white" : "border-graphite-900/15 hover:border-brand-500"} ${dim ? "text-graphite-400" : ""}`}
                  >
                    {o.label}
                  </button>
                ) : (
                  <button
                    key={o.value}
                    type="button"
                    role={single ? "radio" : "checkbox"}
                    aria-checked={on}
                    onClick={() => toggle(o.value)}
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-start text-[15px] transition hover:bg-mist-100 sm:py-2 sm:text-sm"
                  >
                    <span className={`flex-1 ${dim ? "text-graphite-400" : ""}`}>{o.label}</span>
                    {counts && <span className="text-xs text-graphite-400">{n}</span>}
                    <span aria-hidden className={`grid h-5 w-5 shrink-0 place-items-center border text-xs ${single ? "rounded-full" : "rounded-md"} ${on ? "border-brand-500 bg-brand-500 text-white" : "border-graphite-900/25"}`}>{on ? <span className="animate-pop">✓</span> : ""}</span>
                  </button>
                );
              })}
              {!shown.length && <p className="px-2 py-6 text-center text-sm text-graphite-500">Ничего не найдено</p>}
            </div>
            {!single && (
              <div className="border-t border-graphite-900/10 px-5 pt-3 [padding-bottom:calc(0.75rem+env(safe-area-inset-bottom))]">
                <button type="button" onClick={close} className="btn-dark w-full !py-3">Готово{selected.length ? ` (${selected.length})` : ""}</button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
