/**
 * GET /api/me ― ログイン中の本人の会員状態を返す（未ログインなら guest）。
 */
import { createServerSupabase } from "@/lib/supabase/server";
import { loadMembership } from "@/lib/member/membership";
import type { Member } from "@/lib/member/shop";

function reply(body: Member | { error: string }, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(): Promise<Response> {
  const sb = await createServerSupabase();
  try {
    return reply(await loadMembership(sb));
  } catch (err) {
    console.error("me failed:", err instanceof Error ? err.message : "unknown");
    return reply({ error: "会員情報を確認できませんでした。時間をおいて、もう一度お試しください。" }, 503);
  }
}
