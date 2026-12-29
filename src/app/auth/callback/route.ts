/**
 * GET /auth/callback ― メールのログイン用リンクから戻ってくる場所。
 * リンクに付いている code をログインの記録（クッキー）に替えて、マイページへ戻す。
 */
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/member/safe-next";
import { publicOrigin } from "@/lib/http/public-origin";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const origin = publicOrigin(request);
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("next"));

  const sb = await createServerSupabase();
  if (sb && code) {
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  /* リンクの期限切れ・別のブラウザで開いた など */
  return NextResponse.redirect(new URL("/mypage?login=failed", origin));
}
