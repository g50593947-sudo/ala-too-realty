"use client";

import { useEffect, useState } from "react";
import type { Weather } from "@/lib/weather";

// Бишкек — UTC+6 круглый год
const bishkek = () => new Date(Date.now() + 6 * 3_600_000).toISOString().slice(11, 16);
const CLOUD = "M7.5 17.5h9a3.5 3.5 0 0 0 .4-6.98A5 5 0 0 0 7.2 9.3 4.1 4.1 0 0 0 7.5 17.5z";

function Icon({ kind, night }: { kind: Weather["kind"]; night: boolean }) {
  const wet = kind === "rain" || kind === "storm";
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="wxi h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {kind === "clear" && (night
        ? <path className="wxi-moon" d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />
        : <g className="wxi-sun"><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M5.6 18.4l1.5-1.5M16.9 7.1l1.5-1.5" /></g>)}
      {(kind === "fog" || kind === "mist") && <><path className="wxi-a" d="M4 8h12" /><path className="wxi-b" d="M7 12h13" /><path className="wxi-a" d="M4 16h11" /></>}
      {(kind === "clouds" || kind === "overcast") && <path className="wxi-a" d={CLOUD} />}
      {(wet || kind === "snow") && <path d={CLOUD} transform="translate(0 -3)" />}
      {wet && <g className="wxi-drops"><path d="M8 17.5v2.5" /><path d="M12 17.5v2.5" /><path d="M16 17.5v2.5" /></g>}
      {kind === "snow" && <g className="wxi-drops" strokeWidth="2.4"><path d="M8 18h.01" /><path d="M12 18h.01" /><path d="M16 18h.01" /></g>}
    </svg>
  );
}

/** Время и погода в Бишкеке. Время появляется уже в браузере, чтобы не разойтись с готовой страницей */
export function WeatherChip({ weather, className = "" }: { weather: Weather | null; className?: string }) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    setTime(bishkek());
    const id = setInterval(() => setTime(bishkek()), 5000);
    return () => clearInterval(id);
  }, []);
  const [h, m] = (time ?? "--:--").split(":");
  const night = time !== null && (Number(h) < 6 || Number(h) >= 20);
  const airport = weather?.source === "airport";
  return (
    <div title={weather ? (airport ? "Погода по данным аэропорта «Манас»" : "Погода в центре Бишкека, данные MET Norway") : undefined} className={`flex h-11 items-center gap-2 rounded-full border border-white/25 bg-graphite-950/35 px-3 text-sm md:gap-2.5 md:px-4 text-white backdrop-blur ${className}`}>
      <span className="text-white/80 max-sm:hidden">Бишкек</span>
      <span data-no-t dir="ltr" className="font-semibold tabular-nums">{h}<span className="wx-colon">:</span>{m}</span>
      {weather && (
        <>
          <span aria-hidden className="h-4 w-px bg-white/30" />
          {airport && <span className="text-white/80">Аэропорт</span>}
          <Icon kind={weather.kind} night={night} />
          <span data-no-t dir="ltr" className="font-semibold tabular-nums">{`${weather.temp > 0 ? "+" : weather.temp < 0 ? "−" : ""}${Math.abs(weather.temp)}°`}</span>
          <span className={`truncate text-white/80 ${airport ? "max-sm:hidden" : ""}`}>{weather.label}</span>
          {weather.wind > 0 && <span className="hidden text-white/60 xl:inline">{`ветер ${weather.wind} м/с`}</span>}
        </>
      )}
    </div>
  );
}
