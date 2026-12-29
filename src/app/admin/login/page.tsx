import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { BishkekScene } from "@/components/bishkek/BishkekScene";
import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden bg-graphite-950 p-5">
      <BishkekScene toggle={false} />
      <div className="w-full max-w-md animate-fade-up rounded-[32px] bg-white/95 p-7 shadow-lift backdrop-blur md:p-10">
        <Logo />
        <h1 className="mt-7 font-serif text-4xl font-medium">Вход для сотрудников</h1>
        <p className="mt-2 text-sm text-graphite-500">Панель управления объектами и заявками.</p>
        <LoginForm />
      </div>
    </div>
  );
}
