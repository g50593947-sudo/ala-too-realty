"use client";

import { useApp } from "./Providers";
import { HeartIcon } from "./icons";

export function FavoriteButton({ id, variant = "icon" }: { id: number; variant?: "icon" | "full" }) {
  const { isFavorite, toggleFavorite } = useApp();
  const active = isFavorite(id);
  const label = active ? "Убрать из избранного" : "Добавить в избранное";
  if (variant === "full") {
    return (
      <button type="button" onClick={() => toggleFavorite(id)} aria-pressed={active} className="btn-outline w-full">
        <HeartIcon key={String(active)} className={`h-5 w-5 ${active ? "animate-pop fill-gold-500 text-gold-500" : ""}`} />
        {active ? "В избранном" : "В избранное"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id);
      }}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 place-items-center rounded-full backdrop-blur transition hover:scale-110 active:scale-90 ${active ? "bg-gold-500 text-graphite-950" : "bg-white/85 text-graphite-900 hover:bg-white"}`}
    >
      <HeartIcon key={String(active)} className={`h-5 w-5 ${active ? "animate-pop fill-current" : ""}`} />
    </button>
  );
}
