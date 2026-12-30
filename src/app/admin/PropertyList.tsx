"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import { SearchIcon } from "@/components/icons";
import { DeleteButton } from "./DeleteButton";
import { deletePropertyAction } from "./actions";

export type Row = { id: number; slug: string; title: string; image?: string; type: string; deal: "sale" | "rent"; district: string; price: string; status: string; code: string; featured: boolean; isDemo: boolean };

const STATUS: Record<string, { label: string; tone: string; dot: string }> = {
  active: { label: "Опубликован", tone: "bg-green-50 text-green-800", dot: "bg-green-500" },
  hidden: { label: "Скрыт", tone: "bg-graphite-900/5 text-graphite-600", dot: "bg-graphite-400" },
  sold: { label: "Продан / сдан", tone: "bg-brand-300/40 text-brand-700", dot: "bg-brand-500" },
};
const TABS = [
  { id: "all", label: "Все", test: () => true },
  { id: "sale", label: "Продажа", test: (r: Row) => r.deal === "sale" },
  { id: "rent", label: "Аренда", test: (r: Row) => r.deal === "rent" },
  { id: "hidden", label: "Скрытые", test: (r: Row) => r.status === "hidden" },
  { id: "sold", label: "Проданные", test: (r: Row) => r.status === "sold" },
];

/** Там, где браузер умеет, карточки плавно переезжают на новые места */
function morph(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  doc.startViewTransition(() => flushSync(update));
}

/** Список объектов с мгновенным поиском */
export function PropertyList({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const test = TABS.find((t) => t.id === tab)!.test;
  const list = rows.filter((r) => {
    const text = `${r.title} ${r.district} ${r.type} ${r.code} ${r.price}`.toLowerCase();
    return test(r) && words.every((w) => text.includes(w));
  });

  return (
    <>
      <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative block md:w-80">
          <span className="sr-only">Поиск по объектам</span>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-graphite-400" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Название, район или код" className="field !rounded-full !pl-12" />
        </label>
        <div role="group" aria-label="Показать" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0 md:pb-0">
          {TABS.map((t) => {
            const n = rows.filter(t.test).length;
            return (
              <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => morph(() => setTab(t.id))} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition duration-300 active:scale-95 ${tab === t.id ? "bg-graphite-900 text-white" : "bg-white text-graphite-600 hover:text-brand-700"}`}>
                {t.label} <span className="opacity-60">{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ul className="mt-5 grid grid-cols-1 gap-3" aria-live="polite">
        {list.map((r, i) => {
          const s = STATUS[r.status] ?? STATUS.hidden;
          return (
            <li key={r.id} style={{ viewTransitionName: `obj-${r.id}`, animationDelay: `${Math.min(i, 10) * 45}ms` }} className="group flex animate-fade-up flex-col gap-4 rounded-3xl bg-white p-3 shadow-card transition duration-300 hover:shadow-soft md:flex-row md:items-center md:pr-5">
              <Link href={`/admin/obekty/${r.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                <span className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-mist-200 sm:w-28">
                  {r.image && <Image src={r.image} alt="" fill sizes="112px" className={`object-cover transition duration-700 group-hover:scale-110 ${r.status === "hidden" ? "opacity-50 grayscale" : ""}`} />}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 font-semibold leading-snug transition group-hover:text-brand-700">{r.title}</span>
                  <span className="mt-1 block truncate text-sm text-graphite-500">{r.type} · {r.district}</span>
                  <span className="mt-0.5 block text-xs text-graphite-500">{r.code}{r.featured && " · ★ Популярный"}{r.isDemo && " · Демо"}</span>
                </span>
              </Link>
              <div className="flex items-center justify-between gap-4 px-1 md:justify-end md:px-0">
                <span className="whitespace-nowrap font-sans tabular-nums tracking-tight text-xl font-bold">{r.price}</span>
                <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${s.tone}`}><span className={`h-2 w-2 rounded-full ${s.dot} ${r.status === "active" ? "animate-pulse" : ""}`} />{s.label}</span>
              </div>
              <div className="flex gap-2 max-md:[&>*]:flex-1 max-md:[&_button]:w-full">
                <Link href={`/admin/obekty/${r.id}`} className="btn-outline !px-4 !py-2.5 text-sm">Изменить</Link>
                <Link href={`/obekty/${r.slug}`} target="_blank" className={`btn-outline !px-4 !py-2.5 text-sm ${r.status === "hidden" ? "!hidden" : ""}`} aria-label={`Открыть на сайте: ${r.title}`}>На сайте</Link>
                <DeleteButton action={deletePropertyAction} id={r.id} confirmText={`Удалить объект «${r.title}»? Это действие нельзя отменить.`} />
              </div>
            </li>
          );
        })}
        {!list.length && (
          <li className="animate-fade-up rounded-3xl bg-white p-10 text-center shadow-card">
            <p className="font-serif text-2xl">{rows.length ? "Ничего не найдено" : "Объектов пока нет"}</p>
            <p className="mt-2 text-sm text-graphite-500">{rows.length ? "Измените поиск или выберите другую вкладку." : "Добавьте первый объект, и он появится в каталоге."}</p>
          </li>
        )}
      </ul>
    </>
  );
}
