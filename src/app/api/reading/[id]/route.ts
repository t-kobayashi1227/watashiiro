/**
 * POST /api/reading/:id ― プレミアム鑑定の文章を返す。
 * 名前・生年月日はURLに載せずに本文で受け取り、保存もログへの記録もしない。
 */
import { NumerologyError } from "@/lib/numerology";
import { canReadPremium, canServeDraft } from "@/lib/premium/access";
import { buildReading } from "@/lib/premium/build-reading";
import { READING_IDS, type ReadingId, type ReadingResponse } from "@/lib/premium/reading-types";

const MAX_BODY = 4000;

function reply(body: ReadingResponse | { error: string }, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await ctx.params;
  if (!(READING_IDS as readonly string[]).includes(id)) return reply({ error: "この鑑定は見つかりませんでした。" }, 404);
  if ((id === "aisho" || id === "fufu-aisho") && !canServeDraft()) return reply({ error: "この鑑定は、ただいま準備中です。" }, 403);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return reply({ error: "入力内容が長すぎます。" }, 413);
  const text = await request.text();
  if (text.length > MAX_BODY) return reply({ error: "入力内容が長すぎます。" }, 413);

  let body: { input?: unknown; teaserOnly?: unknown } | null;
  try {
    body = JSON.parse(text);
  } catch {
    return reply({ error: "入力内容を確認できませんでした。" }, 400);
  }

  try {
    const result = buildReading(id as ReadingId, body?.input);
    /* teaserOnly は「返す量を減らす」ことだけができる。全文を返すかどうかはサーバーが決める */
    let full = false;
    if (body?.teaserOnly !== true) {
      try {
        full = await canReadPremium();
      } catch (err) {
        console.error("membership check failed:", err instanceof Error ? err.message : "unknown");
        return reply({ error: "会員情報を確認できませんでした。時間をおいて、もう一度お試しください。" }, 503);
      }
    }
    return reply({ teaser: result.teaser, sections: full ? result.sections : null });
  } catch (err) {
    if (err instanceof NumerologyError) return reply({ error: err.message }, 400);
    /* 入力内容（名前・生年月日）がログに残らないよう、エラーの種類だけを記録する */
    console.error("reading failed:", id, err instanceof Error ? err.name : "unknown");
    return reply({ error: "鑑定文をつくれませんでした。" }, 500);
  }
}
