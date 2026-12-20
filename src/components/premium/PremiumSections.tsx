import { CrownIcon } from "@/components/premium/CrownIcon";
import { Reveal } from "@/components/ui/Reveal";
import type { PremiumSection } from "@/lib/premium/biorhythm-premium";

/**
 * プレミアム鑑定の本文表示（会員なら読める状態）。
 * 元データ：js/premium/paywall.js（area / sectionsHtml）
 * ペイウォールの出し分け自体は src/components/premium/PaywallArea.tsx が担当する。
 */
export function PremiumSections({
  title,
  sections,
  freeNotice,
  demoNotice,
  statusNote,
}: {
  title: string;
  sections: PremiumSection[];
  /** 今はまだ無料公開中であることのお知らせ（現在のサイト設定：mode "free"） */
  freeNotice?: boolean;
  /** 運営者用デモで、プレミアム会員として表示していることのお知らせ */
  demoNotice?: boolean;
  /** お支払いエラー・解約手続き済みなどのお知らせ */
  statusNote?: string;
}) {
  return (
    <div>
      <div className="prem-head">
        <CrownIcon />
        <p className="m-0 text-xs tracking-[0.3em] text-text-soft">PREMIUM</p>
        <h3>
          プレミアム鑑定
          <br />「{title}」
        </h3>
        {freeNotice && <p className="prem-free">現在、無料で公開しています</p>}
        {demoNotice && <p className="demo-badge">デモ表示：プレミアム会員として表示しています</p>}
        {statusNote && <p className="pw-state pw-state--warn">{statusNote}</p>}
      </div>
      <div className="prem-sections">
        {sections.map((s) => (
          <Reveal as="section" key={s.no} className="paper prem-sec">
            <p className="prem-no">{String(s.no).padStart(2, "0")}</p>
            <h4>{s.title}</h4>
            {/* 鑑定の文章は確認済みデータの組み合わせで生成しており、ユーザー入力は常にエスケープ済み */}
            <div dangerouslySetInnerHTML={{ __html: s.html }} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
