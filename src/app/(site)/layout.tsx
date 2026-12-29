import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageBackdrop } from "@/components/PageBackdrop";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="relative isolate">
        <PageBackdrop />
        {children}
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
