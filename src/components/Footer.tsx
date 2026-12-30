import Link from "next/link";
import { PROPERTY_TYPES, SITE, instagramLink, whatsappLink } from "@/lib/site";
import { Tunduk } from "./Tunduk";
import { Logo } from "./Logo";
import { InstagramIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "./icons";

export function Footer() {
  return (
    <footer className="aurora bg-graphite-950 text-mist-100">
      <div className="ornament text-brand-500" />
      <Tunduk className="absolute -bottom-32 right-0 -z-10 h-[420px] w-[420px] text-white/[.05] md:right-24" />
      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-mist-100/60">{SITE.description}</p>
          <div className="mt-6 flex gap-2">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="footer-social"><WhatsAppIcon className="h-5 w-5" /></a>
            <a href={instagramLink} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="footer-social"><InstagramIcon className="h-5 w-5" /></a>
            <a href={`mailto:${SITE.email}`} aria-label="Электронная почта" className="footer-social"><MailIcon className="h-5 w-5" /></a>
          </div>
        </div>
        <div>
          <h2 className="footer-title">Каталог</h2>
          <ul className="space-y-3 text-sm">
            {PROPERTY_TYPES.map((t) => (
              <li key={t.slug}><Link className="footer-link inline-block hover:translate-x-1" href={`/katalog/${t.slug}`}>{t.plural}</Link></li>
            ))}
            <li><Link className="footer-link inline-block hover:translate-x-1" href="/izbrannoe">Избранное</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Клиентам</h2>
          <ul className="space-y-3 text-sm">
            <li><Link className="footer-link inline-block hover:translate-x-1" href="/podbor">Подобрать недвижимость</Link></li>
            <li><Link className="footer-link inline-block hover:translate-x-1" href="/prodat">Продать или сдать</Link></li>
            <li><Link className="footer-link inline-block hover:translate-x-1" href="/ipoteka">Ипотечный калькулятор</Link></li>
            <li><Link className="footer-link inline-block hover:translate-x-1" href="/#komanda">Наши риелторы</Link></li>
            <li><Link className="footer-link inline-block hover:translate-x-1" href="/#voprosy">Частые вопросы</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Контакты</h2>
          <ul className="space-y-3 text-sm text-mist-100/80">
            <li><a className="footer-link inline-flex items-center gap-2" href={SITE.phoneHref}><PhoneIcon className="h-4 w-4" />{SITE.phone}</a></li>
            <li><a className="footer-link inline-flex items-center gap-2" href={SITE.phone2Href}><PhoneIcon className="h-4 w-4" />{SITE.phone2}</a></li>
            <li><a className="footer-link inline-flex items-center gap-2" href={`mailto:${SITE.email}`}><MailIcon className="h-4 w-4" />{SITE.email}</a></li>
            <li><a className="footer-link inline-block hover:translate-x-1" href={SITE.mapUrl} target="_blank" rel="noopener noreferrer">{SITE.address}</a></li>
            {SITE.schedule.map((s) => (
              <li key={s.days}>{s.days}: {s.hours}</li>
            ))}
          </ul>
          <Link href="/kontakty" className="mt-5 inline-block text-sm font-semibold text-brand-400 hover:text-brand-300">Все контакты и карта →</Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 pb-24 pt-6 text-xs text-mist-100/70 md:flex-row md:items-center md:justify-between md:pb-6 md:pe-28">
          <p>© {new Date().getFullYear()} {SITE.name}. Объявления с пометкой «Демо», отзывы и карточки риелторов являются примерами.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <span className="inline-flex gap-1.5"><a href="https://api.met.no/" target="_blank" rel="noopener noreferrer" className="hover:text-mist-100">Погода: MET Norway</a><a data-no-t dir="ltr" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="hover:text-mist-100">(CC BY 4.0)</a></span>
            <Link href="/politika" className="hover:text-mist-100">Политика конфиденциальности</Link>
            <Link href="/admin" className="hover:text-mist-100" rel="nofollow">Вход для сотрудников</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
