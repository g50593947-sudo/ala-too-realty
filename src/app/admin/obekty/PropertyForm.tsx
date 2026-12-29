"use client";

import { startTransition, useActionState, useState } from "react";
import Link from "next/link";
import type { Agent } from "@prisma/client";
import type { PropertyView } from "@/lib/properties";
import { DISTRICTS, USD_KGS_RATE, isRent, typeByValue } from "@/lib/site";
import { FLOOR_TYPES, FURNITURE, HOUSING_CLASSES, REPAIRS, SERIES, hasField, type SpecField } from "@/lib/options";
import { TypeOptions } from "@/components/TypeOptions";
import { OptionPicker } from "@/components/OptionPicker";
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

/** Характеристика, которая есть не у всех типов: скрытая не отправляется, но введённое значение не теряется */
function Spec({ type, ...rest }: Omit<FieldProps, "name"> & { type: string; name: SpecField }) {
  const show = hasField(type, rest.name);
  return (
    <fieldset disabled={!show} className={show ? "min-w-0" : "hidden"}>
      <Field {...rest} />
    </fieldset>
  );
}

function Select({ name, value, options, empty = "Не указано" }: { name: string; value?: string | number | null; options: readonly (string | [number, string])[]; empty?: string }) {
  const list = options.map((o) => (typeof o === "string" ? { v: o, l: o } : { v: String(o[0]), l: o[1] }));
  const cur = value === null || value === undefined ? "" : String(value);
  return (
    <select id={`f-${name}`} name={name} defaultValue={cur} className="admin-input">
      <option value="">{empty}</option>
      {/* Значение старого объявления, которого нет в списке: оставляем, чтобы оно не пропало при сохранении */}
      {cur && !list.some((o) => o.v === cur) && <option value={cur}>{cur}</option>}
      {list.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
    </select>
  );
}

const ROOMS: [number, string][] = [[0, "Студия"], ...Array.from({ length: 10 }, (_, i): [number, string] => [i + 1, String(i + 1)])];
const FLOORS = Array.from({ length: 40 }, (_, i): [number, string] => [i + 1, String(i + 1)]);
const DISTRICT_OPTIONS = DISTRICTS.map((d) => ({ value: d, label: d }));

export function PropertyForm({ property, agents }: { property?: PropertyView; agents: Agent[] }) {
  const [state, action, pending] = useActionState<PropertyFormState, FormData>(savePropertyAction, {});
  const e = state.errors ?? {};
  const p = property;
  const [type, setType] = useState<string>(p?.type ?? "apartment");
  // Пока валюту не выбрали вручную: аренда — в сомах, продажа — в долларах
  const [picked, setPicked] = useState<string | undefined>(p ? (p.priceKgs ? "KGS" : "USD") : undefined);
  const currency = picked ?? (isRent(type) ? "KGS" : "USD");
  const unit = typeByValue(type)?.unit;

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
        <Field errors={e} name="type" label="Категория *">
          <select id="f-type" name="type" value={type} onChange={(ev) => setType(ev.target.value)} className="admin-input">
            <TypeOptions by="value" />
          </select>
        </Field>
        <Field errors={e} name="status" label="Статус">
          <select id="f-status" name="status" defaultValue={p?.status ?? "active"} className="admin-input">
            <option value="active">Опубликован</option>
            <option value="hidden">Скрыт</option>
            <option value="sold">{isRent(type) ? "Сдан" : "Продан"}</option>
          </select>
        </Field>
        <Field errors={e} name="district" label="Район *">
          <OptionPicker id="f-district" name="district" title="Район Бишкека" placeholder="Выберите район" options={DISTRICT_OPTIONS} defaultValue={p ? [p.district] : []} single invalid={!!e.district} buttonClass="admin-input" />
        </Field>
        <Field errors={e} name="address" label="Адрес *"><input id="f-address" name="address" defaultValue={p?.address} className="admin-input" aria-invalid={inv("address")} /></Field>
        <Field errors={e} name="priceUsd" label={unit ? `Цена за ${unit === "мес." ? "месяц" : "сутки"} *` : "Цена *"} hint={`Вторая валюта считается сама по курсу ${USD_KGS_RATE} сом за $1`}>
          <div className="flex gap-2">
            <input id="f-priceUsd" name="price" type="number" min={1} step="any" inputMode="numeric" defaultValue={p?.priceKgs ?? p?.priceUsd} className="admin-input min-w-0 flex-1" aria-invalid={inv("priceUsd")} />
            <select name="currency" aria-label="Валюта цены" value={currency} onChange={(ev) => setPicked(ev.target.value)} className="admin-input !w-24 shrink-0">
              <option value="USD">$</option>
              <option value="KGS">сом</option>
            </select>
          </div>
        </Field>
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
        <p className="-mt-3 text-sm text-graphite-500 md:col-span-3">Показаны только поля для выбранного типа. По ним клиенты ищут объекты в каталоге, поэтому заполните как можно больше.</p>
        <Spec type={type} errors={e} name="rooms" label="Количество комнат"><Select name="rooms" value={p?.rooms} options={ROOMS} /></Spec>
        <Field errors={e} name="area" label="Площадь, м² *"><input id="f-area" name="area" type="number" step="any" min={0} inputMode="decimal" defaultValue={p?.area} className="admin-input" aria-invalid={inv("area")} /></Field>
        <Spec type={type} errors={e} name="landArea" label="Участок, сотки"><input id="f-landArea" name="landArea" type="number" step="any" min={0} inputMode="decimal" defaultValue={p?.landArea ?? ""} className="admin-input" /></Spec>
        <Spec type={type} errors={e} name="floor" label="Этаж">
          <div className="grid grid-cols-2 gap-2">
            <Select name="floor" value={p?.floor} options={FLOORS} />
            <select name="floorType" aria-label="Особый этаж" defaultValue={p?.floorType ?? ""} className="admin-input">
              <option value="">Обычный</option>
              {FLOOR_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
        </Spec>
        <Spec type={type} errors={e} name="floorsTotal" label="Этажей в доме"><input id="f-floorsTotal" name="floorsTotal" type="number" min={1} inputMode="numeric" defaultValue={p?.floorsTotal ?? ""} className="admin-input" /></Spec>
        <Spec type={type} errors={e} name="condition" label="Ремонт"><Select name="condition" value={p?.condition} options={REPAIRS} /></Spec>
        <Spec type={type} errors={e} name="furniture" label="Мебель"><Select name="furniture" value={p?.furniture} options={FURNITURE} /></Spec>
        <Spec type={type} errors={e} name="series" label="Серия дома"><Select name="series" value={p?.series} options={SERIES} /></Spec>
        <Spec type={type} errors={e} name="housingClass" label="Класс жилья"><Select name="housingClass" value={p?.housingClass} options={HOUSING_CLASSES} /></Spec>
        <Spec type={type} errors={e} name="yearBuilt" label="Год постройки"><input id="f-yearBuilt" name="yearBuilt" type="number" inputMode="numeric" defaultValue={p?.yearBuilt ?? ""} className="admin-input" /></Spec>
        <Spec type={type} errors={e} name="complex" label="Жилой комплекс / здание"><input id="f-complex" name="complex" defaultValue={p?.complex ?? ""} className="admin-input" /></Spec>
        <Spec type={type} errors={e} name="completion" label="Срок сдачи"><input id="f-completion" name="completion" defaultValue={p?.completion ?? ""} placeholder="IV квартал 2027" className="admin-input" /></Spec>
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
