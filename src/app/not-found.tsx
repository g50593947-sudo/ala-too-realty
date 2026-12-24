import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="grid min-h-[70vh] place-items-center px-5 pt-[72px] text-center">
        <div>
          <p className="font-serif text-8xl text-gold-500">404</p>
          <h1 className="mt-4 font-serif text-4xl">Страница не найдена</h1>
          <p className="mt-3 text-graphite-600">Возможно, объект уже продан или ссылка устарела.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-outline">На главную</Link>
            <Link href="/katalog" className="btn-gold">В каталог</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
