import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toView } from "@/lib/properties";

/** GET /api/properties?ids=1,2,3 — объекты для страницы «Избранное» */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") || "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 100);
  if (!ids.length) return NextResponse.json([]);
  const items = await prisma.property.findMany({ where: { id: { in: ids }, status: { not: "hidden" } } });
  return NextResponse.json(items.map(toView));
}
