import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/cake/PageHero";
import { memberConfig } from "@/lib/member/config";
import { CrownIcon } from "@/components/premium/CrownIcon";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "わたしいろプレミアム｜わたしいろ",
  description: "月額制のわたしいろプレミアム。すべてのプレミアム鑑定が追加料金なしで楽しめます。",
};

/**
 * プレミアム会員で使える機能。
 * 元データ：data/site-settings.js（menus）。現在のサイト設定（mode: "free"）で
 * 公開中（status:"public", ready:true）の5件を掲載する（aisho・fufu-aishoは
 * needsReview:"compat"が確認済みでないため非掲載。src/data/compat-profiles.ts参照）。
 */
const FEATURES = [
  {
    title: "あの人の名字になったら？ 詳細鑑定",
    catchCopy: "名字が変わったあとの、未来のあなたを読み解きます",
    href: "/kaisei",
    cta: "占ってみる",
    contents: [
      "名字が変わったあとのあなた",
      "新しい名字とあなたの本質の相性",
      "新しい名字で花ひらく魅力",
      "仕事と働き方の変化",
      "恋愛運・金運の流れ",
      "旧姓と新姓、それぞれの魅力",
      "結婚や新生活のタイミング",
      "未来のあなたを彩るカラー",
      "未来のあなたへのメッセージ",
    ],
  },
  {
    title: "人生の9年間のバイオリズム詳細鑑定",
    catchCopy: "9年ごとにめぐる人生の流れを、1年ずつ・1か月ずつくわしく読み解きます",
    href: "/fortune",
    cta: "占ってみる",
    contents: ["あなたの9年サイクルの今", "これからの9年、1年ずつ（恋愛・仕事・健康）", "恋愛運・金運の9年", "9年の中の「ここぞ」の年", "月ごとの運勢", "あなたの本質と、9年の流れのつきあい方", "これからのあなたへのメッセージ"],
  },
  {
    title: "今月のわたし",
    catchCopy: "日付に合わせて自動で更新。今日・今月・来月の流れと、運気カレンダー",
    href: "/monthly",
    cta: "占ってみる",
    contents: ["今日のわたし", "今月のわたし", "今月の恋愛運", "今月の仕事運・金運", "来月の運勢", "運気カレンダー"],
  },
  {
    title: "お気に入りの人の登録",
    catchCopy: "大切な人の生年月日を登録して、すぐに占えます（ご本人の同意のうえで保存）",
    href: "/mypage#favorites",
    cta: "マイページで使う",
    contents: [] as string[],
  },
  {
    title: "鑑定履歴の保存",
    catchCopy: "読んだプレミアム鑑定を、あとから見返せます（同意のうえで保存）",
    href: "/mypage#history",
    cta: "マイページで使う",
    contents: [] as string[],
  },
];

const FREE = ["総合診断", "誕生日診断", "数字図鑑", "色図鑑", "今日の基本運勢", "基本的なバイオリズム", "名字が変わる前とあとの簡易比較"];

export default function PremiumPage() {
  return (
    <>
      <PageHero kicker="PREMIUM" title="わたしいろプレミアム" lead="もっと深く、わたしを知りたい。" />
      <section className="px-5 pt-6">
        <div className="mx-auto max-w-[760px]">
          <Reveal as="section" className="paper prem-frame plan-card" id="plan" aria-labelledby="h-plan">
            <CrownIcon />
            <p className="m-0 text-xs tracking-[0.3em] text-text-soft">PREMIUM</p>
            <h2 id="h-plan">わたしいろプレミアム</h2>
            {memberConfig.mode === "paid" ? (
              <>
                <p className="pw-lead">
                  月額<b>{memberConfig.plan.price.toLocaleString("ja-JP")}円</b>（税込）で、
                  <br />
                  すべてのプレミアム鑑定が楽しめます。
                </p>
                <p className="text-sm text-text-soft">お申し込みの受付は、ただいま準備中です。</p>
              </>
            ) : (
              <>
                <p className="pw-lead">
                  いまは、すべてのプレミアム鑑定を
                  <br />
                  無料で公開しています。
                </p>
                <p className="text-sm text-text-soft">下の「プレミアム鑑定でできること」から、気になる鑑定をお楽しみください。</p>
              </>
            )}
          </Reveal>

          <div className="mb-7 mt-11 text-center">
            <p className="m-0 mb-1.5 font-head text-xs tracking-[0.28em] text-text-soft">FOR MEMBERS</p>
            <h2 className="font-head text-[clamp(23px,6vw,28px)]">プレミアム会員でできること</h2>
            <p className="mt-2.5 text-text-soft">追加料金なしで、会員期間中は何度でも。</p>
          </div>
          <div className="mn-list">
            {FEATURES.map((f) => (
              <Reveal as="article" key={f.href} className="paper mn-card">
                <h3>{f.title}</h3>
                <p>{f.catchCopy}</p>
                {f.contents.length > 0 && (
                  <ul className="pw-list">
                    {f.contents.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                )}
                <Link href={f.href} className="btn-cake mt-auto flex min-h-[52px] items-center justify-center bg-bg px-7 text-text">
                  {f.cta}
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-text-soft">これから追加されるプレミアム鑑定も、追加料金なしでお楽しみいただけます。</p>

          <Reveal as="section" className="paper free-card" aria-labelledby="h-free">
            <h2 id="h-free">会員登録なしで、ずっと無料</h2>
            <ul className="pw-points pw-points--plain">
              {FREE.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
