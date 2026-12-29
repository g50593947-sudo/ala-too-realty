import { Reveal } from "./Reveal";

export function SectionHeading({ eyebrow, title, text, light = false, center = false }: {
  eyebrow?: string;
  title: string;
  text?: string;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <Reveal className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className={`eyebrow ${light ? "!text-gold-400" : ""} ${center ? "justify-center" : ""}`}>{eyebrow}</p>}
      <h2 className={`mt-3 font-serif text-4xl font-medium leading-[1.1] md:text-5xl ${light ? "text-milk-50" : "text-graphite-950"}`}>{title}</h2>
      {text && <p className={`mt-4 text-lg leading-relaxed ${light ? "text-milk-100/70" : "text-graphite-600"}`}>{text}</p>}
    </Reveal>
  );
}
