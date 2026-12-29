/**
 * ブラウザから見た、このサイトのアドレス（https://… の部分）を求める。
 * Codespaces や公開用サーバーのように中継が入ると、request.url は「localhost:3000」になり、
 * 本当のアドレスは X-Forwarded-Host / X-Forwarded-Proto に入ってくるため。
 */
function forwardedOrigin(request: Request): string | null {
  const first = (name: string) => request.headers.get(name)?.split(",")[0].trim() ?? "";
  const host = first("x-forwarded-host");
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) return null;
  const proto = first("x-forwarded-proto") || new URL(request.url).protocol.replace(":", "");
  if (proto !== "http" && proto !== "https") return null;
  try {
    return new URL(`${proto}://${host}`).origin;
  } catch {
    return null;
  }
}

export function publicOrigin(request: Request): string {
  return forwardedOrigin(request) ?? new URL(request.url).origin;
}

/**
 * 同じサイトのページから送られたものか（CSRF対策）。
 * 中継が Origin を localhost に書きかえることがあるので、サーバー自身のアドレスとも比べる。
 * どちらの場合も、http / https の違いは中継で変わるため、ホスト名（とポート）だけを比べる。
 * X-Forwarded-Host は、ほかのサイトのページからは付けられない（ブラウザの事前確認で止まる）。
 */
export function isSameSiteRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  return host !== "" && (host === new URL(publicOrigin(request)).host || host === new URL(request.url).host);
}
