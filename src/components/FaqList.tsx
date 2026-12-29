export function FaqList({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-graphite-900/10 border-y border-graphite-900/10">
      {items.map((f, i) => (
        <details key={f.q} className="faq group py-2" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold transition hover:text-brand-700 [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-graphite-900/15 text-xl leading-none transition group-open:rotate-45 group-open:border-brand-500 group-open:text-brand-600" aria-hidden>+</span>
          </summary>
          <p className="pb-5 pr-12 leading-relaxed text-graphite-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
