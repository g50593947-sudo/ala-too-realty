"use client";

import { useState } from "react";
import Link from "next/link";
import { leadSchema, type LeadKind } from "@/lib/validation";

export type ExtraField = {
  name: string;
  label: string;
  type?: "text" | "number" | "select" | "date" | "time";
  options?: string[];
  required?: boolean;
  placeholder?: string;
  half?: boolean;
};

type Props = {
  kind: LeadKind;
  propertyId?: number;
  extra?: ExtraField[];
  submitLabel?: string;
  messageLabel?: string;
  messagePlaceholder?: string;
  defaultMessage?: string;
  showEmail?: boolean;
  dark?: boolean;
  successText?: string;
};

type Errors = Record<string, string | undefined>;

export function LeadForm({
  kind,
  propertyId,
  extra = [],
  submitLabel = "Отправить заявку",
  messageLabel = "Сообщение",
  messagePlaceholder = "Расскажите, что вас интересует",
  defaultMessage = "",
  showEmail = false,
  dark = false,
  successText = "Спасибо! Заявка принята — риелтор свяжется с вами в течение 30 минут в рабочее время.",
}: Props) {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverMsg, setServerMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const details: Record<string, string> = {};
    const errs: Errors = {};
    for (const f of extra) {
      const v = String(fd.get(`d_${f.name}`) ?? "").trim();
      if (f.required && !v) errs[`d_${f.name}`] = "Заполните это поле";
      if (v) details[f.label] = v;
    }

    const payload = {
      kind,
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: showEmail ? String(fd.get("email") ?? "") : undefined,
      message: String(fd.get("message") ?? "") || undefined,
      propertyId,
      details: Object.keys(details).length ? details : undefined,
      consent: fd.get("consent") === "on",
      website: String(fd.get("website") ?? ""),
    };

    const parsed = leadSchema.safeParse(payload);
    if (!parsed.success) {
      for (const [k, v] of Object.entries(parsed.error.flatten().fieldErrors)) errs[k] = v?.[0];
    }
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) {
      const first = form.querySelector<HTMLElement>("[aria-invalid='true']");
      first?.focus();
      return;
    }

    setState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setServerMsg(data.message || "Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.");
        setState("error");
        return;
      }
      form.reset();
      setState("done");
    } catch {
      setServerMsg("Нет соединения с сервером. Проверьте интернет и попробуйте снова.");
      setState("error");
    }
  }

  const field = dark ? "field field-dark" : "field";
  const label = `mb-1.5 block text-sm font-medium ${dark ? "text-milk-100/80" : "text-graphite-700"}`;
  const err = (k: string) =>
    errors[k] ? (
      <p id={`${kind}-${k}-err`} className="mt-1.5 text-sm text-red-500">{errors[k]}</p>
    ) : null;
  const a11y = (k: string) => ({
    "aria-invalid": errors[k] ? ("true" as const) : ("false" as const),
    "aria-describedby": errors[k] ? `${kind}-${k}-err` : undefined,
  });

  if (state === "done") {
    return (
      <div role="status" className={`rounded-2xl p-8 text-center ${dark ? "bg-white/5" : "bg-milk-100"}`}>
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold-500 text-2xl text-graphite-950">✓</div>
        <p className={`mt-4 font-serif text-2xl ${dark ? "text-milk-50" : "text-graphite-950"}`}>Заявка отправлена</p>
        <p className={`mt-2 ${dark ? "text-milk-100/70" : "text-graphite-600"}`}>{successText}</p>
        <button type="button" className="mt-6 text-sm font-semibold text-gold-600 hover:text-gold-500" onClick={() => setState("idle")}>
          Отправить ещё одну заявку
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={`${kind}-name`} className={label}>Ваше имя *</label>
        <input id={`${kind}-name`} name="name" autoComplete="name" className={field} placeholder="Например, Айбек" {...a11y("name")} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={`${kind}-phone`} className={label}>Телефон *</label>
        <input id={`${kind}-phone`} name="phone" type="tel" autoComplete="tel" inputMode="tel" className={field} placeholder="+996 555 123 456" {...a11y("phone")} />
        {err("phone")}
      </div>
      {showEmail && (
        <div className="sm:col-span-2">
          <label htmlFor={`${kind}-email`} className={label}>E-mail</label>
          <input id={`${kind}-email`} name="email" type="email" autoComplete="email" className={field} placeholder="you@example.com" {...a11y("email")} />
          {err("email")}
        </div>
      )}

      {extra.map((f) => {
        const id = `${kind}-d_${f.name}`;
        const k = `d_${f.name}`;
        return (
          <div key={f.name} className={f.half === false ? "sm:col-span-2" : ""}>
            <label htmlFor={id} className={label}>{f.label}{f.required ? " *" : ""}</label>
            {f.type === "select" ? (
              <select id={id} name={k} className={field} defaultValue="" {...a11y(k)}>
                <option value="">Не выбрано</option>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input
                id={id}
                name={k}
                type={f.type ?? "text"}
                inputMode={f.type === "number" ? "numeric" : undefined}
                min={f.type === "number" ? 0 : f.type === "date" ? new Date().toISOString().slice(0, 10) : undefined}
                className={field}
                placeholder={f.placeholder}
                {...a11y(k)}
              />
            )}
            {err(k)}
          </div>
        );
      })}

      <div className="sm:col-span-2">
        <label htmlFor={`${kind}-message`} className={label}>{messageLabel}</label>
        <textarea id={`${kind}-message`} name="message" rows={4} defaultValue={defaultMessage} className={`${field} resize-y`} placeholder={messagePlaceholder} {...a11y("message")} />
        {err("message")}
      </div>

      {/* Ловушка для ботов */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="sm:col-span-2">
        <label className={`flex items-start gap-3 text-sm ${dark ? "text-milk-100/70" : "text-graphite-600"}`}>
          <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 shrink-0 accent-gold-500" {...a11y("consent")} />
          <span>
            Даю согласие на обработку персональных данных в соответствии с{" "}
            <Link href="/politika" className="underline underline-offset-2 hover:text-gold-500">политикой конфиденциальности</Link>
          </span>
        </label>
        {err("consent")}
      </div>

      {state === "error" && <p role="alert" className="text-sm text-red-500 sm:col-span-2">{serverMsg}</p>}

      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className="btn-gold w-full sm:w-auto">
          {state === "sending" ? "Отправляем…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
