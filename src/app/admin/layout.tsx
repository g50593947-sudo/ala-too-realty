import type { Metadata } from "next";
import { Tunduk } from "@/components/Tunduk";
import { Logo } from "@/components/Logo";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminNav } from "./AdminNav";
import { logoutAction } from "./actions";

export const metadata: Metadata = { title: "Панель администратора", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) return <main id="main">{children}</main>;
  const newLeads = await prisma.lead.count({ where: { status: "new" } });

  const logout = (
    <form action={logoutAction}>
      <button className="rounded-full border border-white/20 px-4 py-2 text-sm text-mist-100/80 transition hover:border-brand-400 hover:text-white active:scale-95">Выйти</button>
    </form>
  );

  return (
    <div className="min-h-screen bg-mist-100 lg:pl-[264px]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-hidden bg-graphite-950 p-5 text-mist-50 lg:flex">
        <div className="px-1 py-2"><Logo light /></div>
        <div className="ornament -mx-5 mt-4 shrink-0 text-brand-500 [height:18px]" />
        <div className="mt-6"><AdminNav newLeads={newLeads} /></div>
        <Tunduk className="absolute -bottom-20 -right-24 h-80 w-80 text-brand-400/15" />
        <div className="relative z-10 mt-auto">
          <p className="mb-3 truncate px-1 text-xs text-mist-100/60" title={session.email}>{session.email}</p>
          {logout}
        </div>
        <svg viewBox="0 0 264 120" aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 w-full animate-ridge">
          <path d="M0 120V70l40-34 28 22 44-48 36 38 26-18 50 44 40-22v68z" className="fill-white/[.05]" /><path d="M0 120V96l60-22 50 18 70-30 84 34v24z" className="fill-white/[.05]" />
        </svg>
      </aside>

      <header className="sticky top-0 z-40 flex items-center justify-between bg-graphite-950 px-5 py-3 text-mist-50 lg:hidden"><Logo light />{logout}</header>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-graphite-950/95 px-2 pt-1.5 backdrop-blur [padding-bottom:calc(.4rem+env(safe-area-inset-bottom))] lg:hidden"><AdminNav newLeads={newLeads} mobile /></div>

      <main id="main" className="mx-auto max-w-[1240px] px-4 pb-32 pt-7 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">{children}</main>
    </div>
  );
}
