"use client";

import Link from "next/link";
import { GENPLAN, GENPLAN_CHANGES, ZONES, ZONE_GROUPS } from "@/lib/genplan";
import { Reveal } from "../Reveal";

const PLOTS = [
  { title: "Жилой участок", box: "border-2 border-[#1F78B4]" },
  { title: "Нежилой участок", box: "border-2 border-[#FB4B4B]" },
  { title: "Здание", box: "border border-[#FF9A2E] bg-[#F9C588]" },
];

/** Расшифровка цветов, источники и оговорки под картой */
export function MapNotes() {
  return (
    <>
      <Reveal><section className="mt-16">
        <h2 className="font-serif text-4xl">Что значат цвета генплана</h2>
        <div className="mt-7 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {ZONE_GROUPS.map((g) => (
            <div key={g.key}>
              <h3 className="font-semibold">{g.title}</h3>
              <ul className="mt-3 space-y-2.5">
                {ZONES.filter((z) => z.group === g.key).map((z) => (
                  <li key={z.id} className="flex items-center gap-3 text-graphite-700">
                    <span aria-hidden className={`h-6 w-6 shrink-0 rounded-md ring-1 ring-graphite-900/20 ${z.id === 21 ? "zone-hatch" : ""}`} style={{ backgroundColor: z.color }} />
                    <span>{z.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <h3 className="mt-10 font-semibold">Линии кадастра</h3>
        <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2.5">
          {PLOTS.map((p) => (
            <li key={p.title} className="flex items-center gap-3 text-graphite-700"><span aria-hidden className={`h-6 w-6 shrink-0 rounded-md ${p.box}`} /><span>{p.title}</span></li>
          ))}
        </ul>
      </section></Reveal>

      <Reveal><section className="mt-16 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-card md:p-8">
          <h2 className="font-serif text-3xl">Свежие изменения</h2>
          <p className="mt-3 text-graphite-600">На карте чертёж, который опубликован на сайте мэрии: он утверждён 25 апреля 2026 года. 27 октября 2026 года Кабинет министров изменил генплан (постановление № 721). По сообщениям СМИ, изменения коснулись этих мест:</p>
          <ul className="mt-4 space-y-3">
            {GENPLAN_CHANGES.map((c) => (
              <li key={c} className="flex gap-3 text-graphite-700"><span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" /><span>{c}</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-graphite-900 p-6 text-white shadow-card md:p-8">
          <h2 className="font-serif text-3xl">Карта для справки</h2>
          <p className="mt-3 text-mist-100/85">Это удобный просмотр открытых данных, а не официальный документ. Кадастр сам предупреждает: его карта схематичная и не показывает юридические границы.</p>
          <p className="mt-3 text-mist-100/85">Чертёж генплана наложен по границам участков кадастра и совпадает с ними с точностью около 1 метра.</p>
          <p className="mt-3 text-mist-100/85">Перед покупкой проверьте участок в Кадастре и Бишкекглавархитектуре. Мы поможем это сделать.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/kontakty#forma" className="btn-brand">Проверить участок с нами</Link>
            <a href="https://cadastre.kg" target="_blank" rel="noopener noreferrer" className="btn-ghost-light">Портал Кадастра</a>
            <a href={GENPLAN.source} target="_blank" rel="noopener noreferrer" className="btn-ghost-light">Генплан на сайте мэрии</a>
          </div>
        </div>
      </section></Reveal>
    </>
  );
}
