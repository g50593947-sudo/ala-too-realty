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
  return (
    <nav aria-label="Меню админки" className={mobile ? "grid grid-cols-4" : "grid gap-1.5"}>
      {items.map(({ href, label, icon: Icon, on, badge, blank }) => (
        <Link
          key={href}
          href={href}
          target={blank ? "_blank" : undefined}
          aria-current={on ? "page" : undefined}
          className={mobile
            ? `relative flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition duration-300 active:scale-90 ${on ? "text-gold-400" : "text-milk-100/60"}`
            : `group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-medium transition duration-300 ${on ? "bg-gold-500 text-graphite-950 shadow-[0_10px_30px_-12px_rgba(194,157,95,.9)]" : "text-milk-100/70 hover:translate-x-1 hover:bg-white/5 hover:text-white"}`}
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
