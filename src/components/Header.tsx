"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV, SITE } from "@/lib/site";
import { LanguageList, LanguageMenu } from "./Language";
import { CurrencyToggle } from "./Price";
import { useApp } from "./Providers";
import { CloseIcon, HeartIcon, MenuIcon, PhoneIcon } from "./icons";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const { favorites, ready } = useApp();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = pathname === "/" && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => (href.startsWith("/#") ? false : href === "/katalog" ? pathname === "/katalog" : pathname.startsWith(href));

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        overHero ? "bg-transparent text-white" : "border-b border-graphite-900/5 bg-mist-50/90 text-graphite-900 shadow-sm backdrop-blur-md"
      }`}
    >
      <div className="container flex h-[72px] items-center justify-between gap-2 sm:gap-4">
        <Logo light={overHero} />

        <nav aria-label="Главное меню" className="hidden items-center gap-1 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`nav-link ${isActive(item.href) ? "text-brand-500" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center sm:gap-2">
          <LanguageMenu className="max-[344px]:hidden" />
          <CurrencyToggle className="hidden sm:inline-flex" />
          <Link href="/izbrannoe" aria-label="Избранное" className="relative grid h-10 w-10 place-items-center rounded-full transition hover:text-brand-500">
            <HeartIcon className="h-[22px] w-[22px]" />
            {ready && favorites.length > 0 && (
              <span key={favorites.length} className="absolute end-0.5 top-0.5 grid animate-pop h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-500 px-1 text-xs font-bold text-white">
                {favorites.length}
              </span>
            )}
          </Link>
          <a href={SITE.phoneHref} aria-label="Связаться" className="btn-brand hidden !py-2.5 md:inline-flex xl:max-[1535px]:!px-3.5">
            <PhoneIcon className="h-4 w-4" /> <span className="xl:max-[1535px]:hidden">Связаться</span>
          </a>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full xl:hidden"
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>
      <span className="scroll-line" aria-hidden />
    </header>

      <div
        id="mobile-menu"
        className={`fixed inset-x-0 bottom-0 top-[72px] z-[45] bg-mist-50 text-graphite-900 transition-all duration-300 xl:hidden ${
          open ? "visible opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav aria-label="Мобильное меню" className="container flex h-full flex-col gap-1 overflow-y-auto py-6">
          {[{ href: "/", label: "Главная" }, ...NAV, { href: "/podbor", label: "Подобрать недвижимость" }, { href: "/izbrannoe", label: "Избранное" }].map((item, i) => (
            <Link key={item.href} href={item.href} style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }} className={`flex items-center justify-between border-b border-graphite-900/10 py-4 font-serif text-2xl transition duration-500 ${open ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0 rtl:translate-x-6"}`}>
              {item.label}
            </Link>
          ))}
          <div className="mt-6 flex items-center justify-between">
            <span className="text-sm text-graphite-500">Валюта цен</span>
            <CurrencyToggle />
          </div>
          <p className="mt-6 text-sm text-graphite-500">Язык сайта</p>
          <div className="mt-3"><LanguageList grid onPick={() => setOpen(false)} /></div>
          <a href={SITE.phoneHref} className="btn-brand mt-6">
            <PhoneIcon className="h-4 w-4" /> {SITE.phone}
          </a>
        </nav>
      </div>
    </>
  );
}
