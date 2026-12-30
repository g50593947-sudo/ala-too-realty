"use server";

import { getRates } from "@/lib/rates";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken } from "@/lib/session";
import { slugify } from "@/lib/slug";
import { propertySchema } from "@/lib/validation";

// Хэш-заглушка: сравнение выполняется даже для несуществующего e-mail, чтобы время ответа не выдавало наличие учётной записи
const DUMMY_HASH = "$2b$12$nM7VUKj29SZq8rTliPIoeO1iU.JBgEf/fFGIgPKa7xqfvUz3CdXMS";

export type LoginState = { error?: string; email?: string };

export async function loginAction(_: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Введите e-mail и пароль" };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!rateLimit(`login:${ip}`, 10, 15 * 60 * 1000) || !rateLimit(`login:${email}`, 5, 15 * 60 * 1000)) {
    return { error: "Слишком много попыток входа. Подождите 15 минут.", email };
  }

  const admin = await prisma.admin.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !ok) return { error: "Неверный e-mail или пароль", email };

  const token = await createSessionToken(admin.id, admin.email);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

const optional = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? undefined : s;
};

const ALLOWED_IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_UPLOAD = 8 * 1024 * 1024;

async function saveUploads(files: File[]) {
  const urls: string[] = [];
  const dir = path.join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });
  for (const f of files) {
    if (!f || f.size === 0) continue;
    const ext = ALLOWED_IMAGE_TYPES[f.type];
    if (!ext) throw new Error("Можно загружать только JPG, PNG или WEBP");
    if (f.size > MAX_UPLOAD) throw new Error("Каждая фотография должна быть не больше 8 МБ");
    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await f.arrayBuffer()));
    urls.push(`/api/uploads/${name}`);
  }
  return urls;
}

export type PropertyFormState = { errors?: Record<string, string>; message?: string };

export async function savePropertyAction(_: PropertyFormState, fd: FormData): Promise<PropertyFormState> {
  await requireAdmin();
  const id = Number(fd.get("id")) || undefined;

  let uploaded: string[] = [];
  try {
    uploaded = await saveUploads(fd.getAll("upload").filter((x): x is File => x instanceof File));
  } catch (e) {
    return { errors: { images: (e as Error).message } };
  }

  // Цену можно ввести в долларах или сомах; сомы храним точно, доллары нужны для поиска и сортировки
  const amount = Math.round(Number(String(fd.get("price") ?? "").replace(/\s/g, "").replace(",", ".")));
  const inKgs = fd.get("currency") === "KGS" && amount > 0;

  const raw = {
    title: fd.get("title"),
    slug: optional(fd.get("slug")),
    type: fd.get("type"),
    district: String(fd.get("district") ?? ""),
    address: fd.get("address"),
    priceUsd: inKgs ? Math.max(1, Math.round(amount / (await getRates()).values.USD)) : amount,
    priceKgs: inKgs ? amount : null,
    rooms: optional(fd.get("rooms")),
    area: fd.get("area"),
    landArea: optional(fd.get("landArea")),
    floor: optional(fd.get("floor")),
    floorsTotal: optional(fd.get("floorsTotal")),
    yearBuilt: optional(fd.get("yearBuilt")),
    condition: optional(fd.get("condition")),
    floorType: optional(fd.get("floorType")),
    housingClass: optional(fd.get("housingClass")),
    furniture: optional(fd.get("furniture")),
    series: optional(fd.get("series")),
    complex: optional(fd.get("complex")),
    completion: optional(fd.get("completion")),
    description: fd.get("description"),
    features: lines(fd.get("features")),
    images: [...lines(fd.get("images")), ...uploaded],
    lat: fd.get("lat"),
    lng: fd.get("lng"),
    featured: fd.get("featured") === "on",
    isDemo: fd.get("isDemo") === "on",
    status: fd.get("status"),
    agentId: optional(fd.get("agentId")),
  };

  const parsed = propertySchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      errors[key] ??= issue.message;
    }
    return { errors, message: "Исправьте ошибки в форме" };
  }

  const d = parsed.data;
  let slug = d.slug || slugify(d.title) || `obekt-${Date.now()}`;
  const clash = await prisma.property.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) {
    if (d.slug) return { errors: { slug: "Такой адрес уже занят другим объектом" } };
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const data = {
    ...d,
    slug,
    features: JSON.stringify(d.features),
    images: JSON.stringify(d.images),
    rooms: d.rooms ?? null,
    landArea: d.landArea ?? null,
    floor: d.floor ?? null,
    floorsTotal: d.floorsTotal ?? null,
    yearBuilt: d.yearBuilt ?? null,
    condition: d.condition ?? null,
    floorType: d.floorType ?? null,
    housingClass: d.housingClass ?? null,
    furniture: d.furniture ?? null,
    series: d.series ?? null,
    complex: d.complex ?? null,
    completion: d.completion ?? null,
    agentId: d.agentId ?? null,
  };

  if (id) await prisma.property.update({ where: { id }, data });
  else await prisma.property.create({ data });

  revalidatePath("/", "layout");
  redirect("/admin?saved=1");
}

export async function deletePropertyAction(fd: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().positive().parse(fd.get("id"));
  await prisma.property.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin?deleted=1");
}

export async function updateLeadStatusAction(fd: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().positive().parse(fd.get("id"));
  const status = z.enum(["new", "in_progress", "done"]).parse(fd.get("status"));
  await prisma.lead.update({ where: { id }, data: { status } });
  revalidatePath("/admin", "layout");
}

export async function deleteLeadAction(fd: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().positive().parse(fd.get("id"));
  await prisma.lead.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}
