/**
 * ログイン後に戻るページ。サイトの中のページ（"/" で始まり、"//" や "/\" ではない）だけを許す。
 * 外のサイトへ飛ばされる「オープンリダイレクト」を防ぐため。
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\") || /[\r\n\t]/.test(next)) return "/mypage";
  return next;
}
