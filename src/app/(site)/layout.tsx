import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageBackdrop } from "@/components/PageBackdrop";
import { RatesProvider } from "@/components/Rates";
import { getRates } from "@/lib/rates";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

/** Курс валют общий для всех страниц; готовые страницы обновляются раз в час */
export const revalidate = 3600;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <RatesProvider rates={await getRates()}>
      <Header />
      <main id="main" className="relative isolate">
        <PageBackdrop />
        {children}
      </main>
      <Footer />
      <WhatsAppFloat />
    </RatesProvider>
  );
}
