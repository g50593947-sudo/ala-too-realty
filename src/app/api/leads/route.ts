import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { leadSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
  if (!rateLimit(`lead:${ip}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json({ message: "Слишком много заявок. Попробуйте через несколько минут или позвоните нам." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const errors = Object.fromEntries(Object.entries(parsed.error.flatten().fieldErrors).map(([k, v]) => [k, v?.[0]]));
    return NextResponse.json({ message: "Проверьте правильность заполнения формы.", errors }, { status: 400 });
  }
  const d = parsed.data;
  // Бот заполнил скрытое поле — делаем вид, что всё в порядке
  if (d.website) return NextResponse.json({ ok: true });

  let propertyId: number | undefined;
  if (d.propertyId) {
    const exists = await prisma.property.findUnique({ where: { id: d.propertyId }, select: { id: true } });
    propertyId = exists?.id;
  }

  await prisma.lead.create({
    data: {
      kind: d.kind,
      name: d.name,
      phone: d.phone,
      email: d.email,
      message: d.message,
      details: d.details ? JSON.stringify(d.details) : null,
      propertyId,
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
