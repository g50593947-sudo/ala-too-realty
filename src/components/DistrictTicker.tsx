"use client";

import Link from "next/link";

/** Бегущая строка районов, где сейчас есть объекты. Собирается в браузере: серверный вариант приходил частями, и React пересобирал всю страницу */
export function DistrictTicker({ items }: { items: { district: string; count: number }[] }) {
  if (items.length < 3) return null;
  const row = Array.from({ length: Math.ceil(12 / items.length) }, () => items).flat();
  return (
    <nav aria-label="Районы с объектами" className="ticker overflow-hidden border-y border-graphite-900/5 bg-white py-4">
      <div className="ticker-track flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
            {row.map((d, i) => (
              <li key={i} aria-hidden={i >= items.length || undefined} className="flex items-center">
                <Link href={`/katalog?${new URLSearchParams({ rayon: d.district })}`} tabIndex={copy || i >= items.length ? -1 : undefined} prefetch={false} className="whitespace-nowrap px-6 font-serif text-2xl text-graphite-700 transition hover:text-brand-600">
                  {d.district} <sup className="font-sans text-xs font-semibold text-brand-600">{d.count}</sup>
                </Link>
                <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-brand-400" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </nav>
  );
}
