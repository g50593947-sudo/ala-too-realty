import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="grid min-h-[80vh] place-items-center">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-card md:p-10">
        <Logo />
        <h1 className="mt-8 font-serif text-3xl">Вход для сотрудников</h1>
        <p className="mt-2 text-sm text-graphite-500">Панель управления объектами и заявками.</p>
        <LoginForm />
      </div>
    </div>
  );
}
