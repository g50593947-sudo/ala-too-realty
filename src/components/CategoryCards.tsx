import Image from "next/image";
import Link from "next/link";
import { plural } from "@/lib/format";
import { u } from "@/lib/images";
import { PROPERTY_TYPES, type PropertyType } from "@/lib/site";
import { CountUp } from "./CountUp";
import { Reveal } from "./Reveal";
import { ArrowIcon } from "./icons";

const SIZE: Partial<Record<PropertyType, string>> = {
  apartment: "col-span-2 lg:row-span-2",
  newbuild: "col-span-2",
};

/** Плитка категорий: большая карточка квартир, остальные вокруг неё */
export function CategoryCards({ counts }: { counts: Record<string, number> }) {
  return (
    <div className="grid auto-rows-[190px] grid-cols-2 gap-3 [grid-auto-flow:dense] sm:auto-rows-[230px] sm:gap-5 lg:grid-cols-4">
      {PROPERTY_TYPES.map((t, i) => {
        const n = counts[t.value] ?? 0;
        const big = SIZE[t.value];
        return (
          <Reveal key={t.slug} delay={(i % 4) * 90} className={big} from={i % 3 === 0 ? "zoom" : "up"}>
            <Link href={`/katalog/${t.slug}`} data-tilt className="group relative block h-full overflow-hidden rounded-3xl bg-graphite-800 text-white shadow-card transition duration-500 hover:shadow-lift active:scale-[.98]">
              <span className="settle absolute inset-0"><span className="absolute inset-0 animate-drift" style={{ animationDelay: `${-i * 5}s` }}><Image src={u(t.photo, big ? 1200 : 800)} alt="" fill sizes={big ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"} className="object-cover transition duration-[1.2s] ease-out group-hover:scale-110" /></span></span>
              <span className="absolute inset-0 bg-gradient-to-t from-graphite-950/90 via-graphite-950/25 to-graphite-950/10 transition duration-500 group-hover:from-graphite-950/95" />
              <span className="shine" />
              {n > 0 && (
                <span className="absolute start-3 top-3 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md sm:start-5 sm:top-5">
                  <CountUp value={String(n)} time={900} /> {plural(n, ["объект", "объекта", "объектов"])}
                </span>
              )}
              <span className="absolute inset-x-3.5 bottom-3.5 flex items-end justify-between gap-2 sm:inset-x-5 sm:bottom-5">
                <span className="min-w-0">
                  <span className={`block font-serif font-semibold leading-[1.05] [overflow-wrap:anywhere] ${t.value === "apartment" ? "text-4xl lg:text-6xl" : "text-[21px] sm:text-[27px]"}`}>{t.plural}</span>
                  <span className="mt-2 block h-0.5 w-8 rounded-full bg-brand-400 transition-all duration-500 group-hover:w-20" />
                </span>
                <span className="hidden h-11 w-11 shrink-0 -rotate-45 place-items-center rounded-full border border-white/30 bg-white/10 backdrop-blur transition duration-500 group-hover:rotate-0 group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-white sm:grid">
                  <ArrowIcon className="h-5 w-5" />
                </span>
              </span>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
