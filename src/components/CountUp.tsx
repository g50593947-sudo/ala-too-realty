"use client";

import { useEffect, useRef, useState } from "react";

/** Число внутри строки («1 000+», «12 лет») набегает от нуля, когда блок появляется на экране */
export function CountUp({ value, time = 1400 }: { value: string; time?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value);

  useEffect(() => {
    setText(value);
    const m = value.match(/^(\D*)([\d\s]*\d)(.*)$/);
    const el = ref.current;
    if (!m || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const end = Number(m[2].replace(/\s/g, ""));
    if (!end) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let start = 0;
      const tick = (t: number) => {
        start ||= t;
        const k = Math.min(1, (t - start) / time);
        const n = Math.round(end * (1 - (1 - k) ** 4));
        setText(k < 1 ? m[1] + n.toLocaleString("ru-RU").replace(/\u00a0/g, " ") + m[3] : value);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, time]);

  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums">{text}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}
