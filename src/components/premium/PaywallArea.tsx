"use client";

/**
 * プレミアム鑑定の出し分け（会員なら本文、そうでなければお申し込み導線）。
 * 元データ：js/premium/paywall.js（area）
 * 現在のサイト設定（mode: "free"）では、通常の訪問者には常に本文を表示する。
 * URLに #demo を付けたときだけ、会員の状態（guest/registered/active/past_due/canceled）に
 * 合わせた見え方を試せる。
 */
import { useEffect } from "react";
import { PremiumSections } from "@/components/premium/PremiumSections";
import { PaywallCta } from "@/components/premium/PaywallCta";
import { useShop } from "@/lib/member/useShop";
import { useMemberStore } from "@/lib/member/useMemberStore";
import type { PremiumSection } from "@/lib/premium/biorhythm-premium";

export function PaywallArea({
  menuId,
  title,
  sections,
  contents = [],
  page,
  recordLabel,
  recordInput,
}: {
  /** 履歴に残すときの識別子（例："kaisei-premium"） */
  menuId: string;
  title: string;
  sections: PremiumSection[];
  /** お申し込み導線の「でわかること」一覧（お試し中は省略可） */
  contents?: string[];
  /** 履歴から「もう一度ひらく」で戻る先のパス（例："/kaisei"） */
  page: string;
  /** 履歴に表示する、入力内容の短い説明（例："1992年8月3日生まれ"） */
  recordLabel: string;
  /** 履歴から再度開くときに復元する入力内容 */
  recordInput: Record<string, string>;
}) {
  const shop = useShop();
  const store = useMemberStore();

  useEffect(() => {
    if (!shop.ready || !store.ready || !shop.canRead) return;
    store.recordReading({ menuId, title, page, label: recordLabel, input: recordInput });
    // 記録のトリガーは「読めるようになった」ことだけで十分なため、依存は絞る
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop.ready, store.ready, shop.canRead, menuId, recordLabel]);

  if (!shop.ready) {
    /* マウント前（SSR）は、現在の既定モード（無料公開）のまま表示してちらつきを防ぐ */
    return <PremiumSections title={title} sections={sections} freeNotice />;
  }
  if (shop.mode === "hidden") return null;

  if (shop.canRead) {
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
