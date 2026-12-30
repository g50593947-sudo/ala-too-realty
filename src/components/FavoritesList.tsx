"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { PropertyView } from "@/lib/properties";
import { typeByValue } from "@/lib/site";
import { useApp } from "./Providers";
import { Price } from "./Price";
import { FavoriteButton } from "./FavoriteButton";
import { HeartIcon, PinIcon } from "./icons";

export function FavoritesList() {
  const { favorites, ready, toggleFavorite } = useApp();
  const [items, setItems] = useState<PropertyView[] | null>(null);
  const key = favorites.slice().sort((a, b) => a - b).join(",");

  useEffect(() => {
    if (!ready) return;
    if (!key) {
      setItems([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/properties?ids=${key}`)
      .then((r) => r.json())
      .then((data: PropertyView[]) => {
        if (cancelled) return;
        // Убираем из избранного объекты, удалённые из каталога
        const found = new Set(data.map((d) => d.id));
        favorites.filter((id) => !found.has(id)).forEach(toggleFavorite);
        setItems(data);
      })
      .catch(() => !cancelled && setItems([]));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);

  if (!ready || items === null) {
    return (
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-mist-200" />)}
      </div>
    );
  }

  const visible = items.filter((p) => favorites.includes(p.id));
  if (!visible.length) {
    return (
      <div className="mt-10 rounded-2xl bg-white p-10 text-center shadow-card">
        <HeartIcon className="mx-auto mb-4 h-12 w-12 animate-float text-brand-500" /><p className="font-serif text-3xl">Пока здесь пусто</p>
        <p className="mx-auto mt-3 max-w-md text-graphite-600">Нажмите на сердечко на карточке объекта, чтобы сохранить его и вернуться к нему позже.</p>
        <Link href="/katalog" className="btn-brand mt-6">Перейти в каталог</Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map((p, i) => (
        <article key={p.id} data-tilt style={{ animationDelay: `${i * 90}ms` }} className="group animate-fade-up overflow-hidden rounded-3xl bg-white shadow-card transition duration-500 hover:shadow-lift">
          <Link href={`/obekty/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden">
            <Image src={p.images[0]} alt={p.title} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition duration-1000 group-hover:scale-110" />
            <span className="absolute start-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold">{typeByValue(p.type)?.label}</span>
          </Link>
          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <Price p={p} className="font-sans tabular-nums tracking-tight text-[22px] font-bold" />
              <FavoriteButton id={p.id} />
            </div>
            <h2 className="mt-2 font-semibold"><Link href={`/obekty/${p.slug}`} className="hover:text-brand-700">{p.title}</Link></h2>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-graphite-500"><PinIcon className="h-4 w-4" />{p.district}</p>
            <Link href={`/obekty/${p.slug}`} className="btn-dark mt-5 w-full !py-2.5 text-sm">Подробнее</Link>
          </div>
        </article>
      ))}
    </div>
  );
}
