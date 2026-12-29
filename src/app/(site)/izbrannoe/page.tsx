import type { Metadata } from "next";
import { FavoritesList } from "@/components/FavoritesList";

export const metadata: Metadata = { title: "Избранное", robots: { index: false } };

export default function FavoritesPage() {
  return (
    <div className="pb-24 pt-[112px]">
      <div className="stagger container">
        <p className="eyebrow">Ваш список</p>
        <h1 className="mt-3 font-serif text-5xl font-medium md:text-6xl">Избранные объекты</h1>
        <p className="mt-4 max-w-xl text-lg text-graphite-600">Список хранится в этом браузере и сохраняется после перезагрузки страницы.</p>
        <FavoritesList />
      </div>
    </div>
  );
}
