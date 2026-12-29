"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Общие живые эффекты: полоска перехода между страницами, волна на кнопках и наклон карточек за мышкой */
export function MotionFx() {
  const path = usePathname();
  const [state, setState] = useState<"idle" | "go" | "done">("idle");

  // Новая страница открылась: доводим полоску до конца и прячем
  useEffect(() => {
    setState((s) => (s === "go" ? "done" : s));
    const t = setTimeout(() => setState("idle"), 450);
    return () => clearTimeout(t);
  }, [path]);
  // Если переход так и не случился, полоска не должна висеть
  useEffect(() => {
    if (state !== "go") return;
    const t = setTimeout(() => setState("idle"), 8000);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || e.defaultPrevented && !a.href || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) setState("go");
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onDown = (e: PointerEvent) => {
      const b = (e.target as Element).closest?.<HTMLElement>(".btn, .btn-brand, .btn-dark, .btn-outline, .btn-ghost-light");
      if (!b) return;
      const r = b.getBoundingClientRect();
      const s = document.createElement("span");
      s.className = "ripple";
      const d = Math.max(r.width, r.height) * 2.2;
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      s.onanimationend = () => s.remove();
      b.append(s);
    };

    let card: HTMLElement | null = null;
    const flat = () => {
      if (card) card.style.transform = "";
      card = null;
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (el !== card) flat();
      if (!el) return;
      card = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-6px)`;
    };

    document.addEventListener("click", onClick);
    if (!calm) document.addEventListener("pointerdown", onDown, { passive: true });
    const tilt = !calm && matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (tilt) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", flat);
    }
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", flat);
    };
  }, []);

  return <div aria-hidden className={`route-line route-${state}`} />;
}
