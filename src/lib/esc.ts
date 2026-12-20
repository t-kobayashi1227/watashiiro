/**
 * HTML文字列を安全に組み立てるためのエスケープ。
 * 元データ：js/ui.js（esc）
 * プレミアム鑑定の文章づくり（lib/premium/*）は原文のまま文字列結合でHTMLを組み立てるため、
 * ユーザー入力（姓名など）を埋め込む箇所では必ずこの関数を通すこと。
 */
export function esc(s: unknown): string {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
