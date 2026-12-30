import Image from "next/image";
import Link from "next/link";
import type { PropertyView } from "@/lib/properties";
import { SITE, isRent, propertyCode, typeByValue, whatsappLink } from "@/lib/site";
import { formatNumber, roomsLabel } from "@/lib/format";
import { FavoriteButton } from "./FavoriteButton";
import { Price } from "./Price";
import { AreaIcon, BedIcon, PhoneIcon, PinIcon, StairsIcon, WhatsAppIcon } from "./icons";

export function PropertyMeta({ p, className = "" }: { p: PropertyView; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-graphite-600 ${className}`}>
      {p.rooms !== null ? (
        <li className="inline-flex items-center gap-1.5"><BedIcon className="h-4 w-4 text-brand-600" />{roomsLabel(p.rooms)}</li>
      ) : null}
      <li className="inline-flex items-center gap-1.5">
        <AreaIcon className="h-4 w-4 text-brand-600" />
        {p.type === "land" ? `${formatNumber(p.landArea ?? p.area / 100, 1)} сот.` : `${formatNumber(p.area, 1)} м²`}
      </li>
      {p.floorType && !p.floor ? (
        <li className="inline-flex items-center gap-1.5"><StairsIcon className="h-4 w-4 text-brand-600" />{p.floorType}</li>
      ) : p.floor ? (
        <li className="inline-flex items-center gap-1.5"><StairsIcon className="h-4 w-4 text-brand-600" />{`${p.floor}${p.floorsTotal ? ` / ${p.floorsTotal}` : ""} эт.`}</li>
      ) : p.floorsTotal && (p.type === "house" || p.type === "rent_house") ? (
        <li className="inline-flex items-center gap-1.5"><StairsIcon className="h-4 w-4 text-brand-600" />{`${p.floorsTotal} эт.`}</li>
      ) : null}
    </ul>
  );
}

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`rounded-full bg-graphite-950/75 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-mist-50 backdrop-blur ${className}`} title="Демонстрационное объявление">
      Демо
    </span>
  );
}

export function PropertyCard({ p, priority = false }: { p: PropertyView; priority?: boolean }) {
  const type = typeByValue(p.type);
  const href = `/obekty/${p.slug}`;
  const sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";
  return (
    <article data-tilt className="group relative flex h-full flex-col rounded-[28px] bg-white p-2.5 shadow-card ring-1 ring-graphite-900/[.04] transition duration-500 hover:shadow-lift hover:ring-brand-500/50">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-mist-200">
        <span className="settle absolute inset-0"><Image src={p.images[0]} alt={p.title} fill priority={priority} sizes={sizes} className="object-cover transition duration-[1.2s] ease-out group-hover:scale-110" /></span>
        {/* Второе фото проявляется при наведении */}
        {p.images[1] && <Image src={p.images[1]} alt="" fill sizes={sizes} className="scale-105 object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100 max-lg:hidden" />}
        <span className="absolute inset-0 bg-gradient-to-t from-graphite-950/85 via-graphite-950/5 to-graphite-950/20" />
        <span className="absolute start-3 top-3 flex max-w-[75%] flex-wrap gap-1.5">
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-graphite-900 backdrop-blur">{type?.label}</span>
          {p.status === "sold" && <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">{isRent(p.type) ? "Сдано" : "Продано"}</span>}
          {p.isDemo && <DemoBadge />}
        </span>
        <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3 text-white">
          <Price p={p} className="font-sans tabular-nums tracking-tight text-[26px] font-bold leading-none" secondaryClassName="mt-1.5 !text-white/75" />
          {p.images.length > 1 && <span className="shrink-0 rounded-full bg-graphite-950/70 px-2.5 py-1 text-xs backdrop-blur">{p.images.length} фото</span>}
        </div>
      </div>
      <div className="absolute end-5 top-5 z-10"><FavoriteButton id={p.id} /></div>

      <div className="flex flex-1 flex-col px-3 pb-2.5 pt-4">
        <h3 className="line-clamp-2 text-[17px] font-semibold leading-snug text-graphite-900">
          {/* Ссылка растянута на всю карточку */}
          <Link href={href} className="transition after:absolute after:inset-0 after:rounded-[28px] group-hover:text-brand-700">{p.title}</Link>
        </h3>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-graphite-500">
          <PinIcon className="h-4 w-4 shrink-0 text-brand-600" /> {p.district}
        </p>
        <PropertyMeta p={p} className="mt-4 [&>li]:rounded-full [&>li]:bg-mist-100 [&>li]:px-3 [&>li]:py-1.5 !gap-1.5" />
        <div className="relative z-10 mt-auto grid grid-cols-2 gap-2 pt-5">
          <a href={SITE.phoneHref} className="btn-brand !px-3 !py-2.5 text-sm" aria-label={`Позвонить по объекту «${p.title}»`}>
            <PhoneIcon className="h-4 w-4" />Позвонить
          </a>
          <a
            href={whatsappLink(`Здравствуйте! Интересует объект «${p.title}» (код ${propertyCode(p.id)}).`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline !px-3 !py-2.5 text-sm"
            aria-label={`Написать в WhatsApp по объекту «${p.title}»`}
          >
            <WhatsAppIcon className="h-5 w-5 text-[#1DA851]" />WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
