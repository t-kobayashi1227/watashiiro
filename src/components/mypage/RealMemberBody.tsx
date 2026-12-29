"use client";

/**
 * 「会員情報」カードの中身（ログイン中の本人の、本当の会員状態）。
 * 申し込み・解約は決済をつなぐまで受け付けないので、ここには状態の表示だけを置く。
 */
import { memberConfig } from "@/lib/member/config";
import { jpDate, yen, type Member } from "@/lib/member/shop";

const HEADINGS: Record<Exclude<Member["status"], "guest">, string> = {
  registered: "会員登録（無料）がすんでいます",
  active: "プレミアム会員です",
  past_due: "プレミアム会員です",
  canceled: "解約手続き済みです",
  expired: "プレミアム会員の期間が終了しました",
};

function rowsFor(m: Member): [string, string][] {
  const rows: [string, string][] = [];
  if (m.status === "active" || m.status === "past_due") {
    rows.push(["プラン", memberConfig.plan.title], ["月額料金", `${yen(memberConfig.plan.price)}（税込）`]);
    if (m.since) rows.push(["会員になった日", jpDate(m.since)]);
    if (m.nextBilling) rows.push([m.status === "active" ? "次回請求日" : "お支払い予定日", jpDate(m.nextBilling)]);
  }
  if (m.status === "canceled" && m.accessUntil) {
    rows.push(["ご利用いただける期間", `${jpDate(m.accessUntil)}まで`], ["自動更新", "停止しています"]);
  }
  return rows;
}

export function RealMemberBody({ member, error, onRetry }: { member: Member | null; error: string | null; onRetry: () => void }) {
  if (error) {
    return (
      <>
        <p className="pw-state pw-state--warn" role="alert">
          {error}
        </p>
        <button type="button" className="btn btn--ghost btn--block" onClick={onRetry}>
          もう一度確認する
        </button>
      </>
    );
  }
  if (!member || member.status === "guest") {
    return (
      <p className="text-sm text-text-soft" role="status">
        会員情報を確認しています…
      </p>
    );
  }
  const rows = rowsFor(member);
  return (
    <>
      <p className="my-state">{HEADINGS[member.status]}</p>
      {member.status === "past_due" && <p className="pw-state pw-state--warn">お支払いを確認できませんでした。</p>}
      {rows.length > 0 && (
        <dl className="co-dl">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-sm text-text-soft">
        {memberConfig.mode === "free" && "いまは、すべての鑑定を無料でお楽しみいただけます。"}
        プレミアム会員のお申し込み・解約などの受付は、ただいま準備中です。
      </p>
    </>
  );
}
