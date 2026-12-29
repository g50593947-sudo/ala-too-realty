const DOTS = ["#2F62F2", "#FFC93C", "#1FB67A", "#FF5C6C", "#6B96FF", "#FFC93C", "#2F62F2", "#1FB67A", "#FF5C6C", "#6B96FF"];

/** Галочка, которая рисуется сама, и небольшой салют вокруг */
export function SuccessMark({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <span aria-hidden className={`relative inline-grid place-items-center ${className}`}>
      {DOTS.map((c, i) => <i key={i} className="burst" style={{ background: c, ["--a" as string]: `${i * 36}deg`, animationDelay: `${450 + (i % 3) * 40}ms` }} />)}
      <svg viewBox="0 0 64 64" className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="29" className="animate-pop fill-brand-500 [transform-origin:center]" />
        <path d="m20 33 8.5 8.5L45 25" stroke="#fff" strokeWidth="5" pathLength={1} className="mark-line" />
      </svg>
    </span>
  );
}
