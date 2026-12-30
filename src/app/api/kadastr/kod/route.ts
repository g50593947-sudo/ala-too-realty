import { allowed, kadastrByCode } from "@/lib/kadastr";

/** Участок по коду ЕНИ: ?kod=1-04-09-0029-0003 */
export async function GET(req: Request) {
  const digits = (new URL(req.url).searchParams.get("kod") ?? "").replace(/\D/g, "").slice(0, 13);
  if (digits.length !== 13) return Response.json({ parcel: null });
  if (!(await allowed("kod", 30))) return Response.json({ error: "limit" }, { status: 429 });
  try {
    return Response.json({ parcel: await kadastrByCode(digits) });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
