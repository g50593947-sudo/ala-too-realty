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
        <li className="inline-flex items-center gap-1.5"><BedIcon className="h-4 w-4 text-gold-600" />{roomsLabel(p.rooms)}</li>
      ) : null}
      <li className="inline-flex items-center gap-1.5">
        <AreaIcon className="h-4 w-4 text-gold-600" />
        {p.type === "land" ? `${formatNumber(p.landArea ?? p.area / 100, 1)} сот.` : `${formatNumber(p.area, 1)} м²`}
      </li>
      {p.floorType && !p.floor ? (
        <li className="inline-flex items-center gap-1.5"><StairsIcon className="h-4 w-4 text-gold-600" />{p.floorType}</li>
      ) : p.floor ? (
        <li className="inline-flex items-center gap-1.5"><StairsIcon className="h-4 w-4 text-gold-600" />{p.floor}{p.floorsTotal ? ` / ${p.floorsTotal}` : ""} эт.</li>
      ) : p.floorsTotal && (p.type === "house" || p.type === "rent_house") ? (
        <li className="inline-flex items-center gap-1.5"><StairsIcon className="h-4 w-4 text-gold-600" />{p.floorsTotal} эт.</li>
      ) : null}
    </ul>
  );
}

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`rounded-full bg-graphite-950/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-milk-50 backdrop-blur ${className}`} title="Демонстрационное объявление">
      Демо
    </span>
  );
}

export function PropertyCard({ p, priority = false }: { p: PropertyView; priority?: boolean }) {
  const type = typeByValue(p.type);
  const href = `/obekty/${p.slug}`;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition duration-500 hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link href={href} tabIndex={-1} aria-hidden>
          <Image
            src={p.images[0]}
            alt={p.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-graphite-900 backdrop-blur">{type?.label}</span>
            {p.status === "sold" && <span className="rounded-full bg-gold-500 px-2.5 py-1 text-xs font-semibold text-graphite-950">{isRent(p.type) ? "Сдано" : "Продано"}</span>}
            {p.isDemo && <DemoBadge />}
          </div>
          <div className="pointer-events-auto"><FavoriteButton id={p.id} /></div>
        </div>
        {p.images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-graphite-950/60 px-2 py-0.5 text-xs text-white backdrop-blur">{p.images.length} фото</span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Price p={p} className="font-serif text-[26px] font-semibold leading-tight text-graphite-950" />
        <h3 className="mt-2 line-clamp-2 text-[17px] font-semibold leading-snug text-graphite-900">
          <Link href={href} className="hover:text-gold-700">{p.title}</Link>
        </h3>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-graphite-500">
          <PinIcon className="h-4 w-4 shrink-0" /> {p.district}
        </p>
        <PropertyMeta p={p} className="mt-4 border-t border-graphite-900/5 pt-4" />
        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <a
            href={whatsappLink(`Здравствуйте! Интересует объект «${p.title}» (код ${propertyCode(p.id)}).`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline !px-3 !py-2.5 text-sm"
            aria-label={`Написать в WhatsApp по объекту «${p.title}»`}
          >
            <WhatsAppIcon className="h-5 w-5 text-[#1DA851]" />WhatsApp
          </a>
          <a href={SITE.phoneHref} className="btn-gold !px-3 !py-2.5 text-sm" aria-label={`Позвонить по объекту «${p.title}»`}>
            <PhoneIcon className="h-4 w-4" />Позвонить
          </a>
          <Link href={href} className="btn-dark col-span-2 !py-2.5 text-sm">Подробнее</Link>
        </div>
      </div>
    </article>
  );
}
