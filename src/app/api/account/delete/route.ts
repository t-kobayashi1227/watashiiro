/**
 * POST /api/account/delete ― 退会（ログイン情報と、保存したデータをすべて削除）。
 * ・本人確認は、サーバーでクッキーのログイン記録を確かめて行う（ブラウザの申告は信用しない）
 * ・ログイン情報を消すと、members / consents / favorites / history の行もデータベース側でまとめて消える
 */
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

function reply(body: { ok: true } | { error: string }, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request): Promise<Response> {
  /* ほかのサイトから勝手に送らせる攻撃（CSRF）を防ぐため、同じサイトからの送信だけを受け付ける */
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return reply({ error: "このページからは手続きできません。" }, 403);

  const sb = await createServerSupabase();
  if (!sb) return reply({ error: "ログイン機能は、ただいま準備中です。" }, 503);
  const { data, error } = await sb.auth.getUser();
  if (error || !data.user) return reply({ error: "ログインしてから、もう一度お試しください。" }, 401);

  const admin = createAdminSupabase();
  if (!admin) return reply({ error: "退会の受付は、ただいま準備中です。お手数ですが、運営者までご連絡ください。" }, 503);

  const del = await admin.auth.admin.deleteUser(data.user.id);
  if (del.error) {
    console.error("account delete failed:", del.error.name);
    return reply({ error: "退会の手続きができませんでした。時間をおいて、もう一度お試しください。" }, 500);
  }
  await sb.auth.signOut({ scope: "local" }).catch(() => undefined);
  return reply({ ok: true });
}
