/**
 * 管理画面のダッシュボードに出す「人数」。
 * 中身はデータベースの関数 admin_member_stats()（supabase/migrations/20261230000000_member_stats.sql）が作る。
 * ここでは、返ってきた値を画面で安心して使える形に整える（数でなければ 0 にする）。
 * 人数以外（メールアドレス・生年月日・鑑定の中身）は、ここを通らないので画面には出ない。
 */
export interface MemberStats {
  today: string;
  /** いま登録されている会員の人数（退会した人は含まない） */
  membersNow: number;
  /** 状態ごとの人数。registered＝登録しただけ、active＝プレミアム会員 など */
  byStatus: Record<string, number>;
  newToday: number;
  new7days: number;
  new30days: number;
  newThisMonth: number;
  /** これまでに登録した人の延べ人数（退会した人も含む） */
  registeredTotal: number;
  deletedTotal: number;
  deleted30days: number;
  consentActive: number;
  consentWithdrawn: number;
  usingFavorites: number;
  usingHistory: number;
  /** 直近30日の日ごとの増減（古い順） */
  daily: { date: string; registered: number; deleted: number }[];
}

type Raw = Record<string, unknown>;

const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const str = (v: unknown): string => (typeof v === "string" ? v : "");

function counts(v: unknown): Record<string, number> {
  if (typeof v !== "object" || v === null) return {};
  return Object.fromEntries(Object.entries(v as Raw).map(([k, n]) => [k, num(n)]));
}

export function toMemberStats(raw: unknown): MemberStats {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Raw;
  const daily = Array.isArray(r.daily) ? r.daily : [];
  return {
    today: str(r.today),
    membersNow: num(r.members_now),
    byStatus: counts(r.by_status),
    newToday: num(r.new_today),
    new7days: num(r.new_7days),
    new30days: num(r.new_30days),
    newThisMonth: num(r.new_this_month),
    registeredTotal: num(r.registered_total),
    deletedTotal: num(r.deleted_total),
    deleted30days: num(r.deleted_30days),
    consentActive: num(r.consent_active),
    consentWithdrawn: num(r.consent_withdrawn),
    usingFavorites: num(r.using_favorites),
    usingHistory: num(r.using_history),
    daily: daily.map((d) => {
      const row = (typeof d === "object" && d !== null ? d : {}) as Raw;
      return { date: str(row.date), registered: num(row.registered), deleted: num(row.deleted) };
    }),
  };
}
