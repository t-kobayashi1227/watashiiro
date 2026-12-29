"use client";

/**
 * プレミアム鑑定の出し分け（会員なら本文、そうでなければお申し込み導線）。
 * 元データ：js/premium/paywall.js（area）
 * 本文はサーバーから受け取ったもの（useReading）だけを表示する。
 * 現在のサイト設定（mode: "free"）では、通常の訪問者には常に本文を表示する。
 * 会員限定（mode: "paid"）では、サーバーが本文を返したかどうかだけで決める。
 * URLに #demo を付けたときだけ、会員の状態（guest/registered/active/past_due/canceled）に
 * 合わせた見え方を試せる。
 */
import { useEffect } from "react";
import { PremiumSections } from "@/components/premium/PremiumSections";
import { PaywallCta } from "@/components/premium/PaywallCta";
import type { ShopState } from "@/lib/member/useShop";
import { useMemberStore } from "@/lib/member/useMemberStore";
import type { Reading } from "@/lib/premium/useReading";

export function PaywallArea({
  menuId,
  title,
  shop,
  reading,
  contents = [],
  page,
  recordLabel,
  recordInput,
}: {
  /** 履歴に残すときの識別子（例："kaisei-premium"） */
  menuId: string;
  title: string;
  shop: ShopState;
  /** サーバーから受け取った鑑定文（読み込み中・エラーも含む） */
  reading: Reading;
  /** お申し込み導線の「でわかること」一覧（お試し中は省略可） */
  contents?: string[];
  /** 履歴から「もう一度ひらく」で戻る先のパス（例："/kaisei"） */
  page: string;
  /** 履歴に表示する、入力内容の短い説明（例："1992年8月3日生まれ"） */
  recordLabel: string;
  /** 履歴から再度開くときに復元する入力内容 */
  recordInput: Record<string, string>;
}) {
  const store = useMemberStore();
  const sections = reading.data?.sections ?? null;
  const allowed = shop.mode === "paid" || shop.canRead;
  const readable = shop.ready && allowed && sections !== null;

  useEffect(() => {
    if (!store.ready || !readable) return;
    store.recordReading({ menuId, title, page, label: recordLabel, input: recordInput });
    // 記録のトリガーは「読めるようになった」ことだけで十分なため、依存は絞る
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready, readable, menuId, recordLabel]);

  if (shop.mode === "hidden") return null;

  if (reading.error) {
    return (
      <div className="paper empty-note" role="alert">
        <p>{reading.error}</p>
        <button type="button" className="btn btn--ghost" onClick={reading.retry}>
          もう一度読み込む
        </button>
      </div>
    );
  }
  if (!shop.ready || !reading.data) {
    return (
      <p className="paper empty-note" role="status">
        鑑定文を読み込んでいます…
      </p>
    );
  }

  if (allowed && sections) {
    const v = shop.member;
    const statusNote =
      v.status === "canceled"
        ? `解約手続き済みです。${shop.jpDate(v.accessUntil)}までご利用いただけます。`
        : v.status === "past_due"
          ? "お支払いを確認できませんでした。マイページでお支払い方法をご確認ください。"
          : undefined;
    return (
      <PremiumSections
        title={title}
        sections={sections}
        freeNotice={shop.mode === "free"}
        demoNotice={shop.mode === "demo"}
        statusNote={statusNote}
      />
    );
  }

  return <PaywallCta title={title} contents={contents} shop={shop} />;
}
