import { SITE, instagramLink, whatsappLink } from "@/lib/site";
import { LeadForm } from "./LeadForm";
import { MapEmbed } from "./MapEmbed";
import { Tunduk } from "./Tunduk";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { ClockIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";

export function ContactSection({ withMap = true }: { withMap?: boolean }) {
  const items = [
    { icon: PhoneIcon, label: "Телефон", value: SITE.phone, href: SITE.phoneHref, second: { value: SITE.phone2, href: SITE.phone2Href } },
    { icon: WhatsAppIcon, label: "WhatsApp", value: SITE.phone, href: whatsappLink(), external: true },
    { icon: InstagramIcon, label: "Instagram", value: `@${SITE.instagram}`, href: instagramLink, external: true },
    { icon: MailIcon, label: "Электронная почта", value: SITE.email, href: `mailto:${SITE.email}` },
    { icon: PinIcon, label: "Офис", value: SITE.address, href: SITE.mapUrl, external: true },
  ];
  return (
    <section id="kontakty" className="aurora bg-graphite-950 py-20 text-mist-50 md:py-28">
      <Tunduk className="absolute -left-40 -top-24 -z-10 h-[520px] w-[520px] text-brand-400/10" />
      <div className="container">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading light eyebrow="Контакты" title="Приходите в гости или оставьте заявку" />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2">
              {items.map(({ icon: Icon, label, value, href, external, second }, i) => (
                <li key={label} className="group"><Reveal delay={i * 80} from="left" className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 text-brand-400 transition duration-500 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white"><Icon className="h-5 w-5" /></span>
                  <span>
                    <span className="block text-xs uppercase tracking-wider text-mist-100/50">{label}</span>
                    {href ? (
                      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="mt-0.5 block font-medium hover:text-brand-300">{value}</a>
                    ) : (
                      <span className="mt-0.5 block font-medium">{value}</span>
                    )}
                    {second && <a href={second.href} className="mt-1 block font-medium hover:text-brand-300">{second.value}</a>}
                  </span>
                </Reveal></li>
              ))}
              <li className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 text-brand-400 transition duration-500 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white"><ClockIcon className="h-5 w-5" /></span>
                <span>
                  <span className="block text-xs uppercase tracking-wider text-mist-100/50">График работы</span>
                  {SITE.schedule.map((s) => <span key={s.days} className="mt-0.5 block font-medium">{s.days}: {s.hours}</span>)}
                </span>
              </li>
            </ul>
            <p className="mt-8 text-xs text-mist-100/40">Электронная почта указана для примера.</p>
          </div>
          <Reveal from="right"><div id="forma" className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-10">
            <h3 className="font-serif text-3xl">Обратная связь</h3>
            <p className="mt-2 text-mist-100/60">Ответим на вопросы и подберём варианты под ваш бюджет.</p>
            <div className="mt-8"><LeadForm kind="contact" dark showEmail submitLabel="Отправить сообщение" /></div>
          </div></Reveal>
        </div>
        {withMap && <MapEmbed lat={SITE.office.lat} lng={SITE.office.lng} zoom={17} href={SITE.mapUrl} title="Район офиса City Center: 9-й микрорайон, Бишкек" className="mt-14 h-[420px] [&>iframe]:h-[372px]" />}
      </div>
    </section>
  );
}
