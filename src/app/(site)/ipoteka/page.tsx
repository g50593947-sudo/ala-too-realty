import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { MortgageCalculator } from "@/components/MortgageCalculator";

export const metadata: Metadata = {
  title: "Ипотечный калькулятор",
  description: "Рассчитайте ежемесячный платёж по ипотеке на квартиру или дом в Бишкеке: первоначальный взнос, ставка, срок кредита.",
  alternates: { canonical: "/ipoteka" },
};

const steps = [
  ["Предварительный расчёт", "Определите комфортный платёж в калькуляторе и бюджет покупки."],
  ["Одобрение банка", "Поможем собрать документы и подадим заявку сразу в несколько банков-партнёров."],
  ["Выбор объекта", "Подберём квартиру или дом, которые банк примет в залог без лишних проверок."],
  ["Сделка и ключи", "Сопроводим подписание кредитного договора, регистрацию и передачу ключей."],
];

export default function MortgagePage() {
  return (
    <div className="pb-24 pt-[112px]">
      <div className="stagger container">
        <p className="eyebrow">Ипотека</p>
        <h1 className="mt-3 max-w-3xl font-serif text-5xl font-medium md:text-6xl">Ипотечный калькулятор</h1>
        <p className="mt-4 max-w-2xl text-lg text-graphite-600">Предварительный расчёт аннуитетного платежа. Переключите валюту в шапке сайта, чтобы увидеть суммы в сомах.</p>
        <div className="mt-10 rounded-3xl bg-white p-6 shadow-card md:p-10"><MortgageCalculator /></div>

        <h2 className="mt-20 font-serif text-4xl">Как мы помогаем с ипотекой</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t}><Reveal delay={i * 120} className="h-full"><div data-tilt className="h-full rounded-3xl bg-white p-6 shadow-card transition duration-500 hover:shadow-lift">
              <span className="font-serif text-3xl text-brand-600">0{i + 1}</span>
              <h3 className="mt-3 font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-graphite-600">{d}</p>
            </div></Reveal></li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/kontakty#forma" className="btn-brand">Получить консультацию</Link>
          <Link href="/katalog/novostroyki" className="btn-outline">Новостройки с рассрочкой</Link>
        </div>
      </div>
    </div>
  );
}
