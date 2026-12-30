/**
 * GET /api/admin/stats ― 管理画面のダッシュボードに出す「人数」を返す。
 * ・本人確認はサーバーでクッキーのログイン記録から行う（ブラウザの申告は信用しない）
 * ・管理者かどうかは .env.local の ADMIN_EMAILS と照らし合わせる。未設定なら誰にも返さない
 * ・集計は Secret key でしかできない（本人の行しか見えない RLS を通さないため）
 * ・返すのは人数だけ。メールアドレス・生年月日・鑑定の中身はここから出さない
 */
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { adminNotConfigured, isAdmin } from "@/lib/admin/access";
import { toMemberStats, type MemberStats } from "@/lib/admin/stats";

function reply(body: MemberStats | { error: string }, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(): Promise<Response> {
  const sb = await createServerSupabase();
  if (!sb) return reply({ error: "データベースの設定（.env.local）がまだ入っていません。" }, 503);

  const { data, error } = await sb.auth.getUser();
  if (error || !data.user) return reply({ error: "ログインしてから、もう一度お試しください。" }, 401);

  if (adminNotConfigured()) {
    return reply({ error: "管理者のメールアドレス（.env.local の ADMIN_EMAILS）が設定されていません。" }, 503);
  }
  if (!isAdmin(data.user.email)) return reply({ error: "このアカウントでは管理画面を使えません。" }, 403);

  const admin = createAdminSupabase();
  if (!admin) return reply({ error: "集計用の鍵（.env.local の SUPABASE_SECRET_KEY）が設定されていません。" }, 503);

  const res = await admin.rpc("admin_member_stats");
  if (res.error) {
    console.error("admin stats failed:", res.error.message);
    return reply({ error: "集計できませんでした。データベースに 20261230000000_member_stats.sql を実行したか確認してください。" }, 500);
  }
  return reply(toMemberStats(res.data));
}
