import type { CSSProperties } from "react";
import type { Weather } from "@/lib/weather";
import "./weather.css";

const CLOUD = "M30 62c-18 0-26-10-26-20s10-19 24-17C34 10 52 4 68 10 80-2 108-2 118 14c16-8 38-2 42 12 20-4 40 4 44 18 3 12-8 18-22 18z";
// слева %, сверху %, ширина %, секунд на качание
const BANK = [[-8, -7, 36, 34], [14, 4, 30, 41], [32, -10, 40, 37], [54, 2, 32, 45], [74, -6, 38, 39], [2, 12, 24, 50], [64, 13, 26, 47]];

/** Погода поверх рисованного Бишкека: тучи, снег, дождь, туман, гроза. Сам город не меняется */
export function WeatherLayer({ weather }: { weather: Weather }) {
  const { kind, power, wind } = weather;
  const cloudy = kind === "overcast" || kind === "rain" || kind === "snow" || kind === "storm";
  const wet = kind === "rain" || kind === "storm";
  // Чем сильнее ветер, тем сильнее косит снег и дождь
  const style = { "--lean": `${Math.min(28, 4 + wind * 2.5)}deg` } as CSSProperties;
  return (
    <div className="wx" data-power={power} style={style}>
      {kind !== "clear" && kind !== "clouds" && <div className="wx-veil" />}
      {cloudy && (
        <div className="wx-bank">
          {BANK.map(([x, y, w, t], i) => (
            <svg key={x} viewBox="0 0 208 66" style={{ left: `${x}%`, top: `${y}%`, width: `max(${w}%, ${w * 9}px)`, animationDuration: `${t}s`, animationDelay: `${-i * 9}s` }}><path d={CLOUD} /></svg>
          ))}
        </div>
      )}
      {(kind === "fog" || kind === "mist") && <><i className="wx-fog wx-fog-1" /><i className="wx-fog wx-fog-2" /><i className="wx-fog wx-fog-3" /></>}
      {kind === "storm" && (
        <>
          <i className="wx-flash" />
          <svg viewBox="0 0 60 160" className="wx-bolt"><path d="M34 0 8 78h20L14 160 54 60H32L48 0z" /></svg>
        </>
      )}
      {wet && <div className="wx-lean"><i className="wx-rain wx-rain-1" />{power > 1 && <i className="wx-rain wx-rain-2" />}{power > 2 && <i className="wx-rain wx-rain-3" />}</div>}
      {kind === "snow" && <div className="wx-lean"><i className="wx-snow wx-snow-1" /><i className="wx-snow wx-snow-2" />{power > 1 && <i className="wx-snow wx-snow-3" />}</div>}
    </div>
  );
}
