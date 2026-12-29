import Image from "next/image";
import type { Agent } from "@prisma/client";
import { plural } from "@/lib/format";
import { SITE, whatsappLink } from "@/lib/site";
import { PhoneIcon, WhatsAppIcon } from "./icons";

export function AgentCard({ agent }: { agent: Agent }) {
  return (
    <article className="group overflow-hidden rounded-3xl bg-white shadow-card transition duration-500 hover:-translate-y-1.5 hover:shadow-lift">
      <div className="relative aspect-[4/5] overflow-hidden bg-mist-200">
        <Image src={agent.photo} alt={agent.name} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover grayscale-[25%] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
      </div>
      <div className="p-5">
        <h3 className="font-serif text-xl font-semibold">{agent.name}</h3>
        <p className="text-sm text-brand-700">{agent.role}</p>
        <p className="mt-3 text-sm text-graphite-500">
          {agent.experience} {plural(agent.experience, ["год", "года", "лет"])} опыта · {agent.deals} сделок
        </p>
        <div className="mt-4 grid gap-2">
          <a href={SITE.phoneHref} className="btn-outline !px-3 !py-2 text-sm" aria-label={`Позвонить: ${agent.name}`}><PhoneIcon className="h-4 w-4" />Позвонить</a>
          <a href={whatsappLink(`Здравствуйте! Хочу связаться с риелтором: ${agent.name}.`)} target="_blank" rel="noopener noreferrer" className="btn-outline !px-3 !py-2 text-sm" aria-label={`WhatsApp: ${agent.name}`}><WhatsAppIcon className="h-4 w-4 text-[#1DA851]" />WhatsApp</a>
        </div>
      </div>
    </article>
  );
}
