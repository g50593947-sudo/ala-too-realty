import { allowed, kadastrAt } from "@/lib/kadastr";

/** Что находится в точке: ?lat=42.8&lng=74.6 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const lat = Number(q.get("lat")), lng = Number(q.get("lng"));
  if (!(lat > 42.6 && lat < 43.2 && lng > 74.2 && lng < 75)) return Response.json({ parcel: null, building: null });
  if (!(await allowed("info", 60))) return Response.json({ error: "limit" }, { status: 429 });
  try {
    return Response.json(await kadastrAt(lat, lng), { headers: { "Cache-Control": "private, max-age=3600" } });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
