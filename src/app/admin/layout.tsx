import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "./actions";

export const metadata: Metadata = { title: "Панель администратора", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <div className="min-h-screen bg-milk-100">
      {session && (
        <header className="border-b border-graphite-900/10 bg-graphite-950 text-milk-50">
          <div className="container flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex flex-wrap items-center gap-1 text-sm">
              <Link href="/admin" className="mr-3 font-serif text-xl">City Center · Админ</Link>
              <Link href="/admin" className="rounded-full px-3 py-1.5 hover:bg-white/10">Объекты</Link>
              <Link href="/admin/obekty/novyy" className="rounded-full px-3 py-1.5 hover:bg-white/10">Добавить объект</Link>
              <Link href="/admin/zayavki" className="rounded-full px-3 py-1.5 hover:bg-white/10">Заявки</Link>
              <Link href="/" target="_blank" className="rounded-full px-3 py-1.5 text-milk-100/60 hover:bg-white/10">Открыть сайт ↗</Link>
            </div>
            <form action={logoutAction} className="flex items-center gap-3 text-sm">
              <span className="hidden text-milk-100/60 sm:inline">{session.email}</span>
              <button className="rounded-full border border-white/20 px-4 py-1.5 hover:border-gold-400">Выйти</button>
            </form>
          </div>
        </header>
      )}
      <main id="main" className="container py-8">{children}</main>
    </div>
  );
}
