import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";

export const metadata: Metadata = {
  title: "プライバシーについて｜わたしいろ",
  description: "わたしいろでの名前・生年月日の取り扱いについて。",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero kicker="PRIVACY" title="プライバシーについて" />
      <section className="px-5 pt-6">
        <div
          className="prose mx-auto max-w-[760px] bg-white p-6 [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:border-b [&_h2]:border-dashed [&_h2]:border-line [&_h2]:pb-2 [&_h2]:font-head [&_h2]:text-xl [&_h2:first-child]:mt-0 [&_li]:mb-1.5 [&_ul]:pl-[1.3em]"
          style={{ borderRadius: "22px 26px 20px 28px / 26px 20px 28px 22px", boxShadow: "2px 3px 0 rgba(235,217,190,.6)", border: "1px solid rgba(140,122,114,.55)" }}
        >
          <h2>名前と生年月日について</h2>
          <ul>
            <li>入力された名前（ローマ字）と生年月日は、お使いのスマートフォンやパソコンのブラウザの中だけで計算に使います。</li>
            <li>入力内容を、わたしいろのサーバーへ送ることはありません。</li>
            <li>ページを閉じたり、再読み込みしたりすると、入力内容と結果は消えます。</li>
          </ul>

          <h2>アクセス解析・広告・Cookie</h2>
          <p>
            現在、アクセス解析ツール、広告、Cookie（クッキー）は使用していません。今後アクセス解析を導入する場合も、名前・生年月日・診断結果は送信しません。導入するときは、このページでお知らせします。
          </p>

          <h2>文字（フォント）の読み込み</h2>
          <p>文字のデザインのため、Google Fonts からフォントを読み込んでいます。このとき、名前や生年月日などの入力内容が送られることはありません。</p>

          <h2>SNSでの共有</h2>
          <p>「結果を共有する」で作られる文章には、色と数字だけが入り、名前や生年月日は含まれません。</p>

          <h2>プレミアム会員（月額プラン）を始めるとき</h2>
          <p>
            月額プランのお申し込みを受け付けるときは、会員登録に必要な情報（メールアドレスなど）と、その取り扱い方法、保存する期間、削除の方法をこのページでお知らせしてから開始します。クレジットカードなどのお支払い情報は、わたしいろでは受け取らず、決済サービスの会社が管理します。
          </p>

          {/* お問い合わせ先：後続フェーズで会員・サイト設定機能を実装したら、ここに表示する */}
          <p className="mt-4 text-sm text-text-soft">内容を変更する場合は、このページでお知らせします。</p>
        </div>
      </section>
    </>
  );
}
