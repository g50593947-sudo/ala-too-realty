"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronIcon, CloseIcon } from "./icons";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const count = images.length;
  const go = useCallback((d: number) => setActive((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, go]);

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-mist-200">
        <button type="button" className="absolute inset-0 cursor-zoom-in" onClick={() => setOpen(true)} aria-label="Открыть фото на весь экран">
          <Image key={active} src={images[active]} alt={`${title} — фото ${active + 1}`} fill priority sizes="(max-width: 1024px) 100vw, 66vw" className="animate-page object-cover" />
        </button>
        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Предыдущее фото" className="gallery-nav left-3 rotate-180"><ChevronIcon className="h-5 w-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Следующее фото" className="gallery-nav right-3"><ChevronIcon className="h-5 w-5" /></button>
            <span dir="ltr" className="absolute bottom-3 right-3 rounded-full bg-graphite-950/60 px-3 py-1 text-xs text-white backdrop-blur">{active + 1} / {count}</span>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Показать фото ${i + 1}`}
              aria-current={i === active}
              style={{ animationDelay: `${i * 50}ms` }}
              className={`relative aspect-[4/3] animate-fade-up overflow-hidden rounded-lg transition ${i === active ? "ring-2 ring-brand-500 ring-offset-2 ring-offset-mist-50" : "opacity-70 hover:opacity-100"}`}
            >
              <Image src={src} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Просмотр фотографий" className="fixed inset-0 z-[60] flex animate-fade items-center justify-center bg-graphite-950/95 p-4" onClick={() => setOpen(false)}>
          <button type="button" aria-label="Закрыть" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><CloseIcon className="h-6 w-6" /></button>
          <div className="relative h-[80vh] w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <Image key={active} src={images[active]} alt={`${title} — фото ${active + 1}`} fill sizes="100vw" className="animate-page object-contain" />
          </div>
          {count > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Предыдущее фото" className="gallery-nav left-4 rotate-180"><ChevronIcon className="h-5 w-5" /></button>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Следующее фото" className="gallery-nav right-4"><ChevronIcon className="h-5 w-5" /></button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
