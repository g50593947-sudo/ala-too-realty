/** Карта OpenStreetMap — не требует API-ключа */
export function MapEmbed({ lat, lng, zoom = 15, title, className = "" }: { lat: number; lng: number; zoom?: number; title: string; className?: string }) {
  const d = 0.6 / Math.pow(2, zoom - 10);
  const bbox = [lng - d * 1.6, lat - d, lng + d * 1.6, lat + d].map((n) => n.toFixed(5)).join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  return (
    <div className={`overflow-hidden rounded-2xl border border-graphite-900/10 bg-milk-200 ${className}`}>
      <iframe title={title} src={src} loading="lazy" className="h-full min-h-[320px] w-full grayscale-[35%]" referrerPolicy="no-referrer-when-downgrade" />
      <a
        href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-white px-4 py-2.5 text-sm font-medium text-graphite-700 hover:text-gold-700"
      >
        Открыть карту в новом окне →
      </a>
    </div>
  );
}
