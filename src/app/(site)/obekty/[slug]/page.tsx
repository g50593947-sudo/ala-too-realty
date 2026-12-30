import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBySlug, getSimilar } from "@/lib/properties";
import { SITE, isRent, propertyCode, propertyPhones, typeByValue, whatsappLink } from "@/lib/site";
import { floorLabel, formatNumber, objectPrice } from "@/lib/format";
import { Gallery } from "@/components/Gallery";
import { Reveal } from "@/components/Reveal";
import { Price } from "@/components/Price";
import { FavoriteButton } from "@/components/FavoriteButton";
import { MapEmbed } from "@/components/MapEmbed";
import { LeadForm } from "@/components/LeadForm";
import { PropertyCard, PropertyMeta } from "@/components/PropertyCard";
import { MortgageCalculator } from "@/components/MortgageCalculator";
import { PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getBySlug((await params).slug);
  if (!p) return { title: "Объект не найден" };
  const desc = `${p.title}. ${p.district}, ${formatNumber(p.area, 1)} м², ${objectPrice(p, p.priceKgs ? "KGS" : "USD")}. ${p.description.slice(0, 120)}…`;
  return {
    title: p.title,
    description: desc,
    alternates: { canonical: `/obekty/${p.slug}` },
    openGraph: { title: p.title, description: desc, images: p.images.slice(0, 1) },
  };
}

export default async function PropertyPage({ params }: Props) {
  const p = await getBySlug((await params).slug);
  if (!p) notFound();
  const similar = await getSimilar(p, 3);
  const type = typeByValue(p.type);
  const agent = p.agent;
  const rent = isRent(p.type);
  const showM2 = !rent && p.type !== "land";
  const phones = propertyPhones(p.isDemo);
  const waText = `Здравствуйте! Интересует объект «${p.title}» (код ${propertyCode(p.id)}).`;
  const waHref = whatsappLink(waText);

  const specs: [string, string | null | undefined][] = [
    ["Тип", type?.label],
    ["Район", p.district],
    ["Адрес", p.address],
    ["Комнат", p.rooms === 0 ? "Студия" : p.rooms ? String(p.rooms) : null],
    ["Общая площадь", p.type === "land" ? null : `${formatNumber(p.area, 1)} м²`],
    ["Участок", p.landArea ? `${formatNumber(p.landArea, 1)} сот.` : null],
    ["Этаж", floorLabel(p) ?? (p.floorsTotal ? `${p.floorsTotal} эт. в доме` : null)],
    ["Год постройки", p.yearBuilt ? String(p.yearBuilt) : null],
    ["Класс жилья", p.housingClass],
    ["Серия", p.series],
    ["Ремонт", p.condition],
    ["Мебель", p.furniture],
    ["Жилой комплекс", p.complex],
    ["Срок сдачи", p.completion],
    ["Цена за м²", showM2 ? `$${formatNumber(Math.round(p.priceUsd / p.area))}` : null],
    ["Код объекта", propertyCode(p.id)],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: p.description,
    url: `${SITE.url}/obekty/${p.slug}`,
    image: p.images,
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: p.priceKgs ?? p.priceUsd,
        priceCurrency: p.priceKgs ? "KGS" : "USD",
        ...(rent && { unitCode: p.type === "daily" ? "DAY" : "MON" }),
      },
    },
    address: { "@type": "PostalAddress", streetAddress: p.address, addressLocality: "Бишкек", addressCountry: "KG" },
  };

  return (
    <div className="pb-24 pt-[104px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container">
        <nav aria-label="Хлебные крошки" className="text-sm text-graphite-500">
          <Link href="/" className="hover:text-brand-700">Главная</Link><span className="mx-1.5">/</span>
          <Link href="/katalog" className="hover:text-brand-700">Каталог</Link><span className="mx-1.5">/</span>
          {type && <><Link href={`/katalog/${type.slug}`} className="hover:text-brand-700">{type.plural}</Link><span className="mx-1.5">/</span></>}
          <span className="text-graphite-700">{p.title}</span>
        </nav>

        <div className="mt-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-mist-200 px-3 py-1 text-xs font-semibold">{type?.label}</span>
              {p.status === "sold" && <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold">{rent ? "Сдано" : "Продано"}</span>}
              {p.isDemo && <span className="rounded-full bg-graphite-900 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mist-50">Демонстрационное объявление</span>}
            </div>
            <h1 className="mt-3 max-w-3xl font-serif text-4xl font-medium leading-tight md:text-5xl">{p.title}</h1>
            <p className="mt-3 inline-flex items-center gap-1.5 text-graphite-600"><PinIcon className="h-5 w-5 text-brand-600" />{p.district}, {p.address}</p>
            {/* На телефоне карточка с кнопками стоит внизу страницы, поэтому несколько номеров показываем и сверху */}
            {phones.length > 1 && (
              <div className="mt-4 grid justify-start gap-2 lg:hidden">
                {phones.map(({ phone, href }) => (
                  <div key={href} className="flex gap-2">
                    <a href={href} className="btn-outline !px-4 !py-2.5 text-sm"><PhoneIcon className="h-4 w-4 text-brand-600" />{phone}</a>
                    <a href={whatsappLink(waText, phone)} target="_blank" rel="noopener noreferrer" aria-label={`Написать в WhatsApp на ${phone}`} className="btn-outline !px-4 !py-2.5 text-sm"><WhatsAppIcon className="h-5 w-5 text-[#1DA851]" />WhatsApp</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <Gallery images={p.images} title={p.title} />

            <PropertyMeta p={p} className="mt-8 rounded-2xl bg-white p-5 text-base shadow-card" />

            <Reveal><section className="mt-12">
              <h2 className="font-serif text-3xl">Описание</h2>
              <div className="prose-ru mt-4 text-lg leading-relaxed text-graphite-700">
                {p.description.split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}
              </div>
              {p.features.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.features.map((f) => <li key={f} className="rounded-full border border-brand-500/40 bg-white px-3.5 py-1.5 text-sm">{f}</li>)}
                </ul>
              )}
            </section></Reveal>

            <Reveal><section className="mt-12">
              <h2 className="font-serif text-3xl">Характеристики</h2>
              <dl className="mt-5 grid overflow-hidden rounded-2xl bg-white shadow-card sm:grid-cols-2">
                {specs.filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-graphite-900/5 px-5 py-3.5 sm:odd:border-e">
                    <dt className="text-graphite-500">{k}</dt>
                    <dd className="text-end font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </section></Reveal>

            <Reveal><section className="mt-12">
              <h2 className="font-serif text-3xl">Расположение</h2>
              <p className="mt-2 text-graphite-600">{p.district}, {p.address}. Точный адрес сообщим при записи на просмотр.</p>
              <MapEmbed lat={p.lat} lng={p.lng} title={`Расположение объекта: ${p.title}`} className="mt-5 [&>iframe]:h-[380px]" />
            </section></Reveal>

            {!rent && p.type !== "commercial" && (
              <Reveal><section className="mt-12">
                <h2 className="font-serif text-3xl">Расчёт ипотеки</h2>
                <div className="mt-5 rounded-2xl bg-white p-6 shadow-card md:p-8"><MortgageCalculator defaultPrice={p.priceUsd} /></div>
              </section></Reveal>
            )}

            <section id="prosmotr" className="mt-12 rounded-3xl bg-white p-6 shadow-card md:p-10">
              <h2 className="font-serif text-3xl">Записаться на просмотр</h2>
              <p className="mt-2 text-graphite-600">Выберите удобные дату и время — риелтор подтвердит запись по телефону.</p>
              <div className="mt-6">
                <LeadForm
                  kind="viewing"
                  propertyId={p.id}
                  submitLabel="Записаться на просмотр"
                  messageLabel="Комментарий"
                  messagePlaceholder="Например: приеду с семьёй, интересует парковка"
                  extra={[
                    { name: "date", label: "Желаемая дата", type: "date", required: true },
                    { name: "time", label: "Время", type: "select", options: ["09:00–11:00", "11:00–13:00", "13:00–15:00", "15:00–17:00", "17:00–19:00"], required: true },
                  ]}
                />
              </div>
            </section>
          </div>

          {/* Боковая панель */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl bg-white p-6 shadow-card">
              <p className="text-sm text-graphite-500">{p.type === "daily" ? "Цена за сутки" : rent ? "Аренда в месяц" : "Стоимость"}</p>
              <Price p={p} className="font-serif text-4xl font-semibold text-graphite-950" />
              {showM2 && <p className="mt-2 text-sm text-graphite-500">{`$${formatNumber(Math.round(p.priceUsd / p.area))} за м²`}</p>}
              <div className="mt-6 grid gap-2">
                {phones.map(({ phone, href }) => (
                  <a key={href} href={href} className="btn-brand"><PhoneIcon className="h-4 w-4" />Позвонить {phone}</a>
                ))}
                {phones.map(({ phone, href }) => (
                  <a key={href} href={whatsappLink(waText, phone)} target="_blank" rel="noopener noreferrer" className="btn-outline"><WhatsAppIcon className="h-5 w-5 text-[#1DA851]" />{phones.length > 1 ? `WhatsApp ${phone}` : "Написать в WhatsApp"}</a>
                ))}
                <a href="#prosmotr" className="btn-dark">Записаться на просмотр</a>
                <FavoriteButton id={p.id} variant="full" />
              </div>
            </div>

            {agent && (
              <div className="mt-5 rounded-2xl bg-graphite-950 p-6 text-mist-50">
                <p className="text-xs uppercase tracking-wider text-brand-400">Риелтор объекта</p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full">
                    <Image src={agent.photo} alt={agent.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div>
                    <p className="font-serif text-xl">{agent.name}</p>
                    <p className="text-sm text-mist-100/60">{agent.role}</p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-mist-100/40">Карточка риелтора — пример</p>
              </div>
            )}
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-24">
            <h2 className="font-serif text-4xl">Похожие объекты</h2>
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s, i) => <Reveal key={s.id} delay={i * 100} className="h-full"><PropertyCard p={s} /></Reveal>)}
            </div>
          </section>
        )}
      </div>

      {/* Закреплённая панель связи на телефоне */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-3 border-t border-graphite-900/10 bg-mist-50/95 px-4 pt-3 backdrop-blur [padding-bottom:calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-outline !px-3"><WhatsAppIcon className="h-5 w-5 text-[#1DA851]" />Написать</a>
        <a href={SITE.phoneHref} className="btn-brand !px-3"><PhoneIcon className="h-4 w-4" />Позвонить</a>
      </div>
    </div>
  );
}
