"use client";

import { CityMap, type MapObject } from "./CityMap";
import { MapNotes } from "./MapNotes";

/** Вся разметка страницы в клиентском компоненте: иначе React иногда собирает её заново (ошибка #418) */
export function MapView({ objects }: { objects: MapObject[] }) {
  return (
    <div className="pb-24 pt-[104px]">
      <div className="container">
        <div className="stagger">
          <p className="eyebrow">Карта Бишкека</p>
          <h1 className="mt-3 max-w-4xl font-serif text-4xl font-medium md:text-6xl">Генплан и кадастр</h1>
          <p className="mb-7 mt-4 max-w-2xl text-lg text-graphite-600">Нажмите на любое место: увидите, что там предусматривает генплан до 2050 года, и сведения об участке из кадастра.</p>
        </div>
        <CityMap objects={objects} />
        <MapNotes />
      </div>
    </div>
  );
}
