"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AreaIcon, ChatIcon, HomeIcon, PlusIcon } from "@/components/icons";

/** Меню админки: слева на компьютере, внизу под большим пальцем на телефоне */
export function AdminNav({ newLeads, mobile = false }: { newLeads: number; mobile?: boolean }) {
  const path = usePathname();
  const items = [
    { href: "/admin", label: "Объекты", icon: HomeIcon, on: path === "/admin" || /^\/admin\/obekty\/\d/.test(path) },
    { href: "/admin/obekty/novyy", label: mobile ? "Добавить" : "Добавить объект", icon: PlusIcon, on: path === "/admin/obekty/novyy" },
    { href: "/admin/zayavki", label: "Заявки", icon: ChatIcon, on: path === "/admin/zayavki", badge: newLeads },
    { href: "/", label: mobile ? "Сайт" : "Открыть сайт", icon: AreaIcon, on: false, blank: true },
  ];
  const at = items.findIndex((x) => x.on);
  return (
    <nav aria-label="Меню админки" className={`relative grid ${mobile ? "grid-cols-4" : "gap-1.5"}`}>
      {at >= 0 && (mobile
        ? <span aria-hidden className="absolute -top-1.5 left-0 h-[3px] w-1/4 px-7 transition-transform duration-500 ease-out" style={{ transform: `translateX(${at * 100}%)` }}><span className="block h-full rounded-full bg-sun" /></span>
        : <span aria-hidden className="absolute inset-x-0 top-0 h-12 rounded-2xl bg-brand-500 shadow-[0_10px_30px_-12px_rgba(47,98,242,.9)] transition-transform duration-500 ease-[cubic-bezier(.3,1.3,.5,1)]" style={{ transform: `translateY(${at * 54}px)` }} />)}
      {items.map(({ href, label, icon: Icon, on, badge, blank }) => (
        <Link
          key={href}
          href={href}
          target={blank ? "_blank" : undefined}
          aria-current={on ? "page" : undefined}
          className={mobile
            ? `relative flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition duration-300 active:scale-90 ${on ? "text-sun" : "text-mist-100/60"}`
            : `group relative flex items-center gap-3 rounded-2xl h-12 px-4 text-[15px] font-medium transition duration-300 ${on ? "text-white" : "text-mist-100/70 hover:translate-x-1 hover:bg-white/5 hover:text-white"}`}
        >
          <Icon className="h-[22px] w-[22px] shrink-0" />
          {label}
          {!!badge && (
            <span key={badge} className={`grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white ${mobile ? "absolute right-[22%] top-0.5" : "ml-auto"}`}>{badge}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
