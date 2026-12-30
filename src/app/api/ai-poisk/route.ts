import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_LANGS, aiAllowed, aiEnabled, aiSearch, type AiLang } from "@/lib/ai-search";

export const dynamic = "force-dynamic";

const body = z.object({
  q: z.string().trim().min(3).max(300),
  lang: z.enum(Object.keys(AI_LANGS) as [AiLang, ...AiLang[]]).catch("ru"),
});

/** Подключён ли ИИ: без ключа кнопка на сайте не показывается */
export const GET = () => NextResponse.json({ on: aiEnabled() }, { headers: { "Cache-Control": "public, max-age=60" } });

export async function POST(req: Request) {
  if (!aiEnabled()) return NextResponse.json({ error: "off" }, { status: 503 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "query" }, { status: 400 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  if (!aiAllowed(ip)) return NextResponse.json({ error: "limit" }, { status: 429 });

  try {
    return NextResponse.json(await aiSearch(parsed.data.q, parsed.data.lang));
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) console.error("ИИ-поиск: ключ не подошёл");
    else if (e instanceof Anthropic.RateLimitError) console.error("ИИ-поиск: превышен лимит Anthropic");
    else if (e instanceof Anthropic.APIError) console.error(`ИИ-поиск: ошибка ${e.status ?? "связи"} ${e.type ?? ""}`);
    else console.error("ИИ-поиск:", e instanceof Error ? e.message.slice(0, 200) : "ошибка");
    return NextResponse.json({ error: "ai" }, { status: 502 });
  }
}
