import { CrownIcon } from "@/components/premium/CrownIcon";
import type { PremiumSection } from "@/lib/premium/biorhythm-premium";

/**
 * プレミアム鑑定の本文表示。
 * 元データ：js/premium/paywall.js（area / sectionsHtml）
 * 現在のサイト設定（mode: "free"）では、すべてのプレミアム鑑定を無料で公開しているため、
 * ペイウォール（ぼかし・お申し込み導線）は表示せず、鑑定の本文を直接表示する。
 */
export function PremiumSections({ title, sections }: { title: string; sections: PremiumSection[] }) {
  return (
    <div>
      <div className="prem-head">
        <CrownIcon />
        <p className="m-0 text-xs tracking-[0.3em] text-text-soft">PREMIUM</p>
        <h3>
          プレミアム鑑定
          <br />「{title}」
        </h3>
        <p className="prem-free">現在、無料で公開しています</p>
      </div>
      <div className="prem-sections">
        {sections.map((s) => (
          <section key={s.no} className="paper prem-sec">
            <p className="prem-no">{String(s.no).padStart(2, "0")}</p>
            <h4>{s.title}</h4>
            {/* 鑑定の文章は確認済みデータの組み合わせで生成しており、ユーザー入力は常にエスケープ済み */}
            <div dangerouslySetInnerHTML={{ __html: s.html }} />
          </section>
        ))}
      </div>
    </div>
  );
}
