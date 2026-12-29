/**
 * わたしいろ ― 会員状態・デモ切替（試作、ローカルのみ・課金なし）
 * 元データ：js/shop.js
 *
 * ■ 本番化するときの考え方（大切）
 *   このファイルは「画面の出し分け」だけを担当する。本番では、サーバーが
 *   会員かどうかを確認してから、プレミアム鑑定の文章を返す仕組みにする
 *   （画面で隠すだけでは、詳しい人には中身が見えてしまうため）。
 *   → 設計メモ_有料化.md を参照。
 *
 * ■ 運営者用デモ
 *   アドレスの最後に #demo（または ?demo=1）を付けると ON、#nodemo（?demo=0）で OFF。
 *   environment が "production" のときは、#demo を付けても何も起きない。
 *   保存するのは「デモ中かどうか」と「デモの会員状態」だけ（この端末のタブの中だけ・sessionStorage）。
 */
import { memberConfig } from "./config";

export type MemberStatus = "guest" | "registered" | "active" | "past_due" | "canceled" | "expired";

export interface Member {
  status: MemberStatus;
  since?: string;
  nextBilling?: string;
  accessUntil?: string;
  price?: number;
  failedAt?: string;
}

export type Mode = "hidden" | "free" | "paid" | "demo";

const DEMO_KEY = "watashiiro-demo";
const DEMO_MEMBER_KEY = "watashiiro-demo-member";

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

export function demoAllowed(): boolean {
  return memberConfig.demoEnabled && memberConfig.environment !== "production";
}

export function isDemo(): boolean {
  if (!hasWindow() || !demoAllowed()) return false;
  try {
    const q = window.location.search;
    const h = window.location.hash;
    if (/(?:^|[?&])demo=0(?:&|$)/.test(q) || h === "#nodemo") {
      window.sessionStorage.removeItem(DEMO_KEY);
      window.sessionStorage.removeItem(DEMO_MEMBER_KEY);
      return false;
    }
    if (/(?:^|[?&])demo=1(?:&|$)/.test(q) || h === "#demo") {
      window.sessionStorage.setItem(DEMO_KEY, "1");
      return true;
    }
    return window.sessionStorage.getItem(DEMO_KEY) === "1";
  } catch {
    return false;
  }
}

export function endDemo(): void {
  if (!hasWindow()) return;
  try {
    window.sessionStorage.removeItem(DEMO_KEY);
    window.sessionStorage.removeItem(DEMO_MEMBER_KEY);
  } catch {
    /* ストレージが使えない環境では何もしない */
  }
  window.location.href = window.location.pathname;
}

export function mode(): Mode {
  if (isDemo()) return "demo";
  return memberConfig.mode;
}

/* ---------- 日付 ---------- */
function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function todayStr(): string {
  return ymd(new Date());
}
function parseYmd(s?: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
/** 1か月後の同じ日（その月にない日は月末） */
export function addMonth(s?: string): string {
  const d = parseYmd(s) || new Date();
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const last = new Date(y, m + 1, 0).getDate();
  return ymd(new Date(y, m, Math.min(day, last)));
}
export function dayBefore(s?: string): string {
  const d = parseYmd(s);
  if (!d) return s ?? "";
  d.setDate(d.getDate() - 1);
  return ymd(d);
}
export function jpDate(s?: string): string {
  const d = parseYmd(s);
  return d ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日` : "";
}
export function yen(n: number): string {
  return `${n.toLocaleString("ja-JP")}円`;
}

/* ---------- 会員の状態 ---------- */
function readDemoMember(): Member {
  if (!hasWindow()) return { status: "guest" };
  try {
    const raw = window.sessionStorage.getItem(DEMO_MEMBER_KEY);
    if (raw) return JSON.parse(raw) as Member;
  } catch {
    /* 読めなければ未ログイン扱い */
  }
  return { status: "guest" };
}
function writeDemoMember(v: Member): void {
  if (!hasWindow()) return;
  try {
    window.sessionStorage.setItem(DEMO_MEMBER_KEY, JSON.stringify(v));
  } catch {
    /* 保存できない環境では何もしない */
  }
}

export function member(): Member {
  if (mode() !== "demo") return { status: "guest" };
  const v = readDemoMember();
  /* 解約後、期間が終わっていたら終了扱い */
  if (v.status === "canceled" && v.accessUntil && v.accessUntil < todayStr()) return { status: "expired" };
  return v;
}

/** その会員状態で、プレミアム鑑定を読めるか（サーバーの判定と画面の表示で、同じ決まりを使う） */
export function grantsPremium(v: Member): boolean {
  return v.status === "active" || v.status === "canceled" || (v.status === "past_due" && memberConfig.accessWhilePastDue);
}

export function hasPremium(): boolean {
  return grantsPremium(member());
}

export function loggedIn(): boolean {
  return member().status !== "guest";
}

/** プレミアム鑑定・お気に入り・履歴を読めるか */
export function canRead(): boolean {
  const m = mode();
  if (m === "hidden") return false;
  if (m === "free") return true;
  return hasPremium();
}

/** プレミアム会員に申し込めるか（本番の決済が未接続のため、今はデモ中だけ） */
export function canJoin(): boolean {
  return mode() === "demo";
}

/**
 * 資料との照合・運営者の確認がまだの鑑定（好きな人との相性／結婚後の相性）を表示してよいか。
 * 確認がすむまでは、運営者用デモでだけ見られるようにする（一般には「準備中」と表示する）。
 * 参照：運営者向け_確認事項.md 3-2、src/data/compat-profiles.ts
 */
export function canShowDraft(): boolean {
  return mode() === "demo";
}

/* ---------- 申し込み・解約（デモではお金は動きません） ---------- */
export function subscribe(): void {
  if (mode() !== "demo") return;
  const t = todayStr();
  writeDemoMember({ status: "active", since: t, nextBilling: addMonth(t), price: memberConfig.plan.price });
}
export function cancel(): void {
  if (mode() !== "demo") return;
  const v = readDemoMember();
  if (v.status === "active" || v.status === "past_due") {
    writeDemoMember({ status: "canceled", since: v.since, accessUntil: dayBefore(v.nextBilling), price: v.price });
  }
}
export function resume(): void {
  if (mode() !== "demo") return;
  const v = readDemoMember();
  if (v.status === "canceled") {
    writeDemoMember({ status: "active", since: v.since, nextBilling: addMonth(v.accessUntil), price: v.price });
  }
}
export function fixPayment(): void {
  if (mode() !== "demo") return;
  const v = readDemoMember();
  if (v.status === "past_due") writeDemoMember({ ...v, status: "active" });
}
export function demoLogin(): void {
  if (mode() === "demo" && member().status === "guest") writeDemoMember({ status: "registered" });
}
export function logout(): void {
  if (mode() === "demo") writeDemoMember({ status: "guest" });
}
/** デモの状態切りかえ（運営者用の確認） */
export function setDemoState(status: MemberStatus): void {
  const t = todayStr();
  const nb = addMonth(t);
  const map: Record<MemberStatus, Member> = {
    guest: { status: "guest" },
    registered: { status: "registered" },
    active: { status: "active", since: t, nextBilling: nb, price: memberConfig.plan.price },
    past_due: { status: "past_due", since: t, nextBilling: t, price: memberConfig.plan.price, failedAt: t },
    canceled: { status: "canceled", since: t, accessUntil: dayBefore(nb), price: memberConfig.plan.price },
    expired: { status: "expired" },
  };
  writeDemoMember(map[status]);
}
