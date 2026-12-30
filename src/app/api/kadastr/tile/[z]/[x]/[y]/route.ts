import { allowed, kadastrTile } from "@/lib/kadastr";

/** Картинка кадастровой карты. Участки у источника видны только вблизи, поэтому дальние масштабы не запрашиваем */
export async function GET(_: Request, { params }: { params: Promise<{ z: string; x: string; y: string }> }) {
  const p = await params;
  const [z, x, y] = [p.z, p.x, p.y].map((v) => (/^\d{1,7}$/.test(v) ? Number(v) : NaN));
  // Только Бишкек и окрестности: широта 42,6–43,2, долгота 74,2–75,0
  const n = 2 ** z;
  const row = (lat: number) => (0.5 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / (2 * Math.PI)) * n;
  const col = (lng: number) => ((lng + 180) / 360) * n;
  if (!(z >= 15 && z <= 18) || !(x >= Math.floor(col(74.2)) && x <= col(75)) || !(y >= Math.floor(row(43.2)) && y <= row(42.6))) return new Response("Not found", { status: 404 });
  if (!(await allowed("tile", 400))) return new Response("Too many requests", { status: 429 });
  try {
    return new Response(await kadastrTile(z, x, y), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=604800" } });
  } catch {
    return new Response("Unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
