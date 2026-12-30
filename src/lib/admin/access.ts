/**
 * 管理画面を見られる人かどうかの判定（サーバー専用）。
 * 誰が管理者かは .env.local の ADMIN_EMAILS に書く（カンマ区切り。大文字小文字は区別しない）。
 * 未設定のときは「誰も入れない」。設定し忘れたときに公開サーバーで中身が見えてしまわないように、
 * かならず安全な側（閉じる側）に倒す。
 */
import "server-only";

export function parseAdminEmails(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s !== "");
}

export function isAdminEmail(email: string | null | undefined, allowed: string[]): boolean {
  if (allowed.length === 0) return false;
  const target = (email ?? "").trim().toLowerCase();
  return target !== "" && allowed.includes(target);
}

/** .env.local の設定を読んで判定する */
export function isAdmin(email: string | null | undefined): boolean {
  return isAdminEmail(email, parseAdminEmails(process.env.ADMIN_EMAILS ?? ""));
}

/** 管理者が1人も設定されていない（管理画面はサーバーからは使えない） */
export function adminNotConfigured(): boolean {
  return parseAdminEmails(process.env.ADMIN_EMAILS ?? "").length === 0;
}
