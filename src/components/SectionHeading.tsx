import { Words } from "./Language";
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
      {eyebrow && <p className={`eyebrow ${light ? "!text-brand-400" : ""} ${center ? "justify-center" : ""}`}>{eyebrow}</p>}
      <Words text={title} className={`mt-3 font-serif text-4xl font-medium leading-[1.1] md:text-5xl ${light ? "text-mist-50" : "text-graphite-950"}`} />
      {text && <p className={`mt-4 text-lg leading-relaxed ${light ? "text-mist-100/70" : "text-graphite-600"}`}>{text}</p>}
    </Reveal>
  );
}
