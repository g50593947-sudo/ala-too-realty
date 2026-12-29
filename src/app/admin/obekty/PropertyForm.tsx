"use client";

import { startTransition, useActionState } from "react";
import Link from "next/link";
import type { Agent } from "@prisma/client";
import type { PropertyView } from "@/lib/properties";
import { DISTRICTS, PROPERTY_TYPES } from "@/lib/site";
import { savePropertyAction, type PropertyFormState } from "../actions";

type FieldProps = { name: string; label: string; children: React.ReactNode; hint?: string; wide?: boolean; errors: Record<string, string> };

function Field({ name, label, children, hint, wide, errors }: FieldProps) {
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label htmlFor={`f-${name}`} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {hint && !errors[name] && <p className="mt-1 text-xs text-graphite-500">{hint}</p>}
      {errors[name] && <p className="mt-1 text-sm text-red-600">{errors[name]}</p>}
    </div>
  );
}

export function PropertyForm({ property, agents }: { property?: PropertyView; agents: Agent[] }) {
  const [state, action, pending] = useActionState<PropertyFormState, FormData>(savePropertyAction, {});
  const e = state.errors ?? {};
  const p = property;

  const inv = (n: string) => (e[n] ? ("true" as const) : undefined);

  return (
    <form
      className="space-y-8"
      onSubmit={(ev) => {
        // Отправляем вручную, чтобы React не сбрасывал введённые значения при ошибках валидации
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      {p && <input type="hidden" name="id" value={p.id} />}
      {state.message && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.message}</p>}

      <section className="card grid gap-5 md:grid-cols-2">
        <h2 className="font-serif text-2xl md:col-span-2">Основное</h2>
        <Field errors={e} name="title" label="Название *" wide><input id="f-title" name="title" defaultValue={p?.title} className="admin-input" aria-invalid={inv("title")} /></Field>
        <Field errors={e} name="type" label="Тип *">
          <select id="f-type" name="type" defaultValue={p?.type ?? "apartment"} className="admin-input">
            {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Field>
        <Field errors={e} name="status" label="Статус">
          <select id="f-status" name="status" defaultValue={p?.status ?? "active"} className="admin-input">
            <option value="active">Опубликован</option>
            <option value="hidden">Скрыт</option>
            <option value="sold">Продан</option>
          </select>
        </Field>
        <Field errors={e} name="district" label="Район *">
          <select id="f-district" name="district" defaultValue={p?.district ?? ""} className="admin-input">
            <option value="" disabled>Выберите район</option>
            {/* Район старого объявления, которого нет в списке: оставляем, чтобы он не сменился сам при сохранении */}
            {p && !(DISTRICTS as readonly string[]).includes(p.district) && <option>{p.district}</option>}
            {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </Field>
        <Field errors={e} name="address" label="Адрес *"><input id="f-address" name="address" defaultValue={p?.address} className="admin-input" aria-invalid={inv("address")} /></Field>
        <Field errors={e} name="priceUsd" label="Цена, $ *" hint="В сомах пересчитывается автоматически по курсу из настроек"><input id="f-priceUsd" name="priceUsd" type="number" min={1} defaultValue={p?.priceUsd} className="admin-input" aria-invalid={inv("priceUsd")} /></Field>
        <Field errors={e} name="agentId" label="Риелтор">
          <select id="f-agentId" name="agentId" defaultValue={p?.agentId ?? ""} className="admin-input">
            <option value="">Не назначен</option>
            {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </Field>
        <Field errors={e} name="slug" label="Адрес страницы (URL)" hint="Оставьте пустым — сформируется из названия" wide>
          <input id="f-slug" name="slug" defaultValue={p?.slug} placeholder="naprimer-2-komnatnaya-kvartira" className="admin-input" aria-invalid={inv("slug")} />
        </Field>
      </section>

      <section className="card grid gap-5 md:grid-cols-3">
        <h2 className="font-serif text-2xl md:col-span-3">Характеристики</h2>
        <Field errors={e} name="rooms" label="Комнат"><input id="f-rooms" name="rooms" type="number" min={0} defaultValue={p?.rooms ?? ""} className="admin-input" /></Field>
        <Field errors={e} name="area" label="Площадь, м² *"><input id="f-area" name="area" type="number" step="0.1" min={0} defaultValue={p?.area} className="admin-input" aria-invalid={inv("area")} /></Field>
        <Field errors={e} name="landArea" label="Участок, сотки"><input id="f-landArea" name="landArea" type="number" step="0.1" min={0} defaultValue={p?.landArea ?? ""} className="admin-input" /></Field>
        <Field errors={e} name="floor" label="Этаж"><input id="f-floor" name="floor" type="number" defaultValue={p?.floor ?? ""} className="admin-input" /></Field>
        <Field errors={e} name="floorsTotal" label="Этажей в доме"><input id="f-floorsTotal" name="floorsTotal" type="number" min={1} defaultValue={p?.floorsTotal ?? ""} className="admin-input" /></Field>
        <Field errors={e} name="yearBuilt" label="Год постройки"><input id="f-yearBuilt" name="yearBuilt" type="number" defaultValue={p?.yearBuilt ?? ""} className="admin-input" /></Field>
        <Field errors={e} name="condition" label="Состояние"><input id="f-condition" name="condition" defaultValue={p?.condition ?? ""} placeholder="Евроремонт" className="admin-input" /></Field>
        <Field errors={e} name="complex" label="Жилой комплекс"><input id="f-complex" name="complex" defaultValue={p?.complex ?? ""} className="admin-input" /></Field>
        <Field errors={e} name="completion" label="Срок сдачи"><input id="f-completion" name="completion" defaultValue={p?.completion ?? ""} placeholder="IV квартал 2027" className="admin-input" /></Field>
      </section>

      <section className="card grid gap-5 md:grid-cols-2">
        <h2 className="font-serif text-2xl md:col-span-2">Описание и фото</h2>
        <Field errors={e} name="description" label="Описание *" hint="Абзацы разделяйте пустой строкой" wide>
          <textarea id="f-description" name="description" rows={7} defaultValue={p?.description} className="admin-input" aria-invalid={inv("description")} />
        </Field>
        <Field errors={e} name="features" label="Особенности" hint="По одной на строку: «Подземный паркинг», «Вид на горы»…">
          <textarea id="f-features" name="features" rows={6} defaultValue={p?.features.join("\n")} className="admin-input" />
        </Field>
        <Field errors={e} name="images" label="Фотографии (ссылки) *" hint="По одной ссылке на строку. Первая — обложка.">
          <textarea id="f-images" name="images" rows={6} defaultValue={p?.images.join("\n")} className="admin-input font-mono text-xs" aria-invalid={inv("images")} />
        </Field>
        <Field errors={e} name="upload" label="Или загрузите файлы" hint="JPG, PNG или WEBP, до 8 МБ каждый" wide>
          <input id="f-upload" name="upload" type="file" accept="image/jpeg,image/png,image/webp" multiple className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-graphite-900 file:px-4 file:py-2 file:text-milk-50" />
        </Field>
      </section>

      <section className="card grid gap-5 md:grid-cols-2">
        <h2 className="font-serif text-2xl md:col-span-2">Карта и отображение</h2>
        <Field errors={e} name="lat" label="Широта *" hint="Например 42.8746 — можно взять из openstreetmap.org"><input id="f-lat" name="lat" type="number" step="any" defaultValue={p?.lat ?? 42.8746} className="admin-input" /></Field>
        <Field errors={e} name="lng" label="Долгота *"><input id="f-lng" name="lng" type="number" step="any" defaultValue={p?.lng ?? 74.5698} className="admin-input" /></Field>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="featured" defaultChecked={p?.featured} className="h-4 w-4 accent-gold-500" /> Показывать в «Популярных объектах»</label>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="isDemo" defaultChecked={p ? p.isDemo : false} className="h-4 w-4 accent-gold-500" /> Демонстрационное объявление (пометка «Демо»)</label>
      </section>

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="btn-gold">{pending ? "Сохраняем…" : p ? "Сохранить изменения" : "Добавить объект"}</button>
        <Link href="/admin" className="btn-outline">Отмена</Link>
      </div>
    </form>
  );
}
