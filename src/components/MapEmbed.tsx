/** Карта OpenStreetMap — не требует API-ключа. С href вся карта становится ссылкой на 2ГИС, метка не ставится. */
export function MapEmbed({ lat, lng, zoom = 15, title, href, className = "" }: { lat: number; lng: number; zoom?: number; title: string; href?: string; className?: string }) {
  const d = 0.6 / Math.pow(2, zoom - 10);
  const bbox = [lng - d * 1.6, lat - d, lng + d * 1.6, lat + d].map((n) => n.toFixed(5)).join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${href ? "" : `&marker=${lat},${lng}`}`;
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-graphite-900/10 bg-mist-200 ${className}`}>
      <iframe title={title} src={src} loading="lazy" className="h-full min-h-[320px] w-full grayscale-[35%]" referrerPolicy="no-referrer-when-downgrade" />
      <a
        href={href ?? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`block bg-white px-4 py-2.5 text-sm font-medium text-graphite-700 hover:text-brand-700 ${href ? "after:absolute after:inset-0" : ""}`}
      >
        {href ? "Открыть адрес в 2ГИС и построить маршрут →" : "Открыть карту в новом окне →"}
      </a>
    </div>
  );
}
