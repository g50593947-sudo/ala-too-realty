"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="mt-8 space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">E-mail</label>
        <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Пароль</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      {state.error && <p role="alert" className="animate-shake text-sm text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-brand w-full">{pending ? "Проверяем…" : "Войти"}</button>
    </form>
  );
}
