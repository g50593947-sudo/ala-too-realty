const POLES = Array.from({ length: 40 }, (_, i) => i * 9);

/** Тундук — круг, который венчает купол юрты. Медленно вращается фоном за блоками */
export function Tunduk({ className = "", spin = true }: { className?: string; spin?: boolean }) {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden className={`pointer-events-none ${spin ? "tunduk" : ""} ${className}`} fill="none" stroke="currentColor" strokeLinecap="round">
      <circle r="62" strokeWidth="5" /><circle r="52" strokeWidth="1.5" />
      {[0, 90].map((a) => <path key={a} transform={`rotate(${a})`} strokeWidth="3.5" d="M-49-17Q0-31 49-17M-51 0Q0-13 51 0M-49 17Q0 5 49 17" />)}
      {POLES.map((a) => <path key={a} transform={`rotate(${a})`} strokeWidth="2.2" d="M0-66V-96" />)}
    </svg>
  );
}
