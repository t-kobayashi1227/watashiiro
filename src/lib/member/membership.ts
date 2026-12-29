/**
 * ログイン中の人の会員状態を、データベース（members）から確かめる（サーバー専用）。
 * 会員かどうかの判断は必ずここを通す。ブラウザからの申告や #demo は使わない。
 */
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Member, MemberStatus } from "./shop";

const STATUSES: readonly MemberStatus[] = ["registered", "active", "past_due", "canceled", "expired"];

export interface MemberRow {
  status: string;
  since: string | null;
  next_billing: string | null;
  access_until: string | null;
}

/** 日本時間の今日（サーバーの時計は世界標準時のことが多いため） */
export function todayInJapan(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(now);
}

export function memberFromRow(row: MemberRow | null, today: string): Member {
  const status = STATUSES.find((s) => s === row?.status);
  if (!row || !status) return { status: "registered" };
  /* 解約後、期間が終わっていたら（または期限が分からなければ）終了扱い */
  const ended = status === "canceled" && (!row.access_until || row.access_until < today);
  return {
    status: ended ? "expired" : status,
    since: row.since ?? undefined,
    nextBilling: row.next_billing ?? undefined,
    accessUntil: row.access_until ?? undefined,
  };
}

/** 未ログインなら guest。確かめられなかったときは例外（「会員ではない」と取りちがえないため） */
export async function loadMembership(sb: SupabaseClient | null): Promise<Member> {
  if (!sb) return { status: "guest" };
  const { data, error } = await sb.auth.getUser();
  if (error) {
    const notLoggedIn = error.name === "AuthSessionMissingError" || (error.status !== undefined && error.status >= 400 && error.status < 500 && error.status !== 429);
    if (notLoggedIn) return { status: "guest" };
    throw new Error("auth check failed");
  }
  if (!data.user) return { status: "guest" };
  const res = await sb.from("members").select("status, since, next_billing, access_until").eq("id", data.user.id).maybeSingle();
  if (res.error) throw new Error("members read failed");
  return memberFromRow(res.data as MemberRow | null, todayInJapan());
}
