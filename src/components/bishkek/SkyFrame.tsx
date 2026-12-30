"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MoonIcon, SunIcon, SunsetIcon } from "../icons";

const ORDER = ["day", "evening", "night"] as const;
type Sky = (typeof ORDER)[number];
const LABEL: Record<Sky, string> = { day: "день", evening: "вечер", night: "ночь" };
const ICON = { day: SunIcon, evening: SunsetIcon, night: MoonIcon };

// Бишкек — UTC+6 круглый год. Этот же расчёт стоит в скрипте ниже, чтобы небо было верным ещё до загрузки React
const skyNow = (): Sky => {
  const h = (new Date().getUTCHours() + 6) % 24;
  return h >= 7 && h < 17 ? "day" : h === 6 || (h >= 17 && h < 20) ? "evening" : "night";
};
const BOOT = `(function(e){var h=(new Date().getUTCHours()+6)%24;e.dataset.sky=h>=7&&h<17?"day":h===6||(h>=17&&h<20)?"evening":"night"})(document.currentScript.parentElement)`;

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Рамка сцены: время суток по Бишкеку, параллакс за мышкой и пауза, когда сцены не видно */
export function SkyFrame({ children, toggle, wx }: { children: React.ReactNode; toggle: boolean; wx?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [sky, setSky] = useState<Sky | null>(null);

  useIsoLayout(() => setSky(skyNow()), []);
  useIsoLayout(() => {
    if (sky && ref.current) ref.current.dataset.sky = sky;
  }, [sky]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("bk-paused", !e.isIntersecting));
    io.observe(el);

    let raf = 0;
    const calm = !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => el.style.setProperty("--px", String((0.5 - e.clientX / innerWidth).toFixed(3))));
    };
    if (!calm) addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  const Icon = ICON[sky ?? "evening"];
  return (
    <>
      <div ref={ref} className="bk" data-sky="evening" data-wx={wx} aria-hidden suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        {children}
        <div className="bk-scrim" />
      </div>
      {toggle && sky && (
        <button
          type="button"
          onClick={() => setSky(ORDER[(ORDER.indexOf(sky) + 1) % 3])}
          aria-label={`Сейчас на картинке ${LABEL[sky]}. Сменить время суток`}
          title="Сменить время суток"
          className="absolute right-5 top-[88px] z-10 grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20 active:scale-90 md:right-8"
        >
          <Icon key={sky} className="h-5 w-5 animate-pop" />
        </button>
      )}
    </>
  );
}
