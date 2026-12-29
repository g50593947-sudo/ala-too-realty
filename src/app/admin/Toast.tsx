"use client";

import { useEffect, useState } from "react";
import { CheckIcon } from "@/components/icons";

/** Всплывающее сообщение об успехе; само исчезает через 4 секунды */
export function Toast({ text }: { text: string }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    // Убираем ?saved из адреса, чтобы сообщение не появлялось снова после обновления страницы
    window.history.replaceState(null, "", window.location.pathname);
    const t = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div role="status" className={`fixed bottom-24 left-1/2 z-50 -translate-x-1/2 transition duration-500 lg:bottom-8 ${show ? "" : "pointer-events-none translate-y-6 opacity-0"}`}>
      <p className="flex animate-fade-up items-center gap-3 whitespace-nowrap rounded-full bg-graphite-950 py-2.5 pl-2.5 pr-6 text-sm font-semibold text-white shadow-lift">
        <span className="grid h-8 w-8 animate-pop place-items-center rounded-full bg-green-500 [animation-delay:350ms]"><CheckIcon className="h-5 w-5" /></span>{text}
      </p>
    </div>
  );
}
