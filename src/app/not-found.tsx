import Link from "next/link";
import { Tunduk } from "@/components/Tunduk";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="grid min-h-[70vh] place-items-center px-5 pt-[72px] text-center">
        <div className="stagger">
          <Tunduk className="mx-auto mb-6 h-36 w-36 text-brand-500" />
          <p className="font-serif text-8xl text-brand-500"><span className="inline-block animate-float">4</span><span className="inline-block animate-float [animation-delay:-1.6s]">0</span><span className="inline-block animate-float [animation-delay:-3.2s]">4</span></p>
          <h1 className="mt-4 font-serif text-4xl">Страница не найдена</h1>
          <p className="mt-3 text-graphite-600">Возможно, объект уже продан или ссылка устарела.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-outline">На главную</Link>
            <Link href="/katalog" className="btn-brand">В каталог</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
