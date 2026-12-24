import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";

export const metadata: Metadata = {
  title: "Контакты",
  description: "Контакты агентства недвижимости «Ала-Тоо» в Бишкеке: телефон, WhatsApp, Instagram, адрес офиса и график работы.",
  alternates: { canonical: "/kontakty" },
};

export default function ContactsPage() {
  return (
    <div className="pt-[72px]">
      <h1 className="sr-only">Контакты агентства «Ала-Тоо Недвижимость»</h1>
      <ContactSection />
    </div>
  );
}
