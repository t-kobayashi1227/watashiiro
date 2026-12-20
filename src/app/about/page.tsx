import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";

export const metadata: Metadata = {
  title: "このサイトについて｜わたしいろ",
  description: "数字と色で自分を知る占い「わたしいろ」の楽しみ方としくみ。",
};

export default function AboutPage() {
  return (
    <>
      <PageHero kicker="ABOUT" title="わたしいろについて" />
      <section className="px-5 pt-6">
        <div
          className="prose mx-auto max-w-[760px] bg-white p-6 [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:border-b [&_h2]:border-dashed [&_h2]:border-line [&_h2]:pb-2 [&_h2]:font-head [&_h2]:text-xl [&_h2:first-child]:mt-0 [&_li]:mb-1.5 [&_ol]:pl-[1.3em] [&_ul]:pl-[1.3em]"
          style={{ borderRadius: "22px 26px 20px 28px / 26px 20px 28px 22px", boxShadow: "2px 3px 0 rgba(235,217,190,.6)", border: "1px solid rgba(140,122,114,.55)" }}
        >
          <h2>わたしいろとは</h2>
          <p>
            「わたしいろ」は、名前と生年月日から導いた<strong>数字</strong>と<strong>色</strong>
            で、自分の内側をのぞいてみる占いです。自分のことを知ると、毎日の選び方が少し楽になったり、自分らしさに気づけたりします。
          </p>
          <p>
            数秘は、よく「人生の天気予報」にたとえられます。雨が降りそうなら傘を持って出かけるように、自分の流れを知っておくと、毎日を上手に過ごすヒントになります。
          </p>

          <h2>3つの数字と、ケーキのような三角形</h2>
          <p>診断結果は、3段の三角形で表します。それぞれの段に、数字と色が1つずつ入ります。</p>
          <ul className="!list-none grid gap-2.5 !pl-0">
            <li className="grid gap-0.5 rounded-2xl bg-[#FFF8F5] px-3.5 py-3">
              <b className="text-[13px] tracking-[0.06em] text-accent-strong">A　姓名数</b>
              <span className="font-head text-[17px] font-semibold">周りから見たあなた</span>
              <small className="text-[14.5px] leading-[1.8] text-text-soft">人に見せている自分や、社会の中でのあなた。名前から導きます。</small>
            </li>
            <li className="grid gap-0.5 rounded-2xl bg-[#FFF8F5] px-3.5 py-3">
              <b className="text-[13px] tracking-[0.06em] text-accent-strong">B　イニシャル数</b>
              <span className="font-head text-[17px] font-semibold">無意識にあらわれる、あなたの考え方</span>
              <small className="text-[14.5px] leading-[1.8] text-text-soft">
                知らず知らずのうちに身についた、ものごとの受けとめ方。名前の頭文字から導きます。
              </small>
            </li>
            <li className="grid gap-0.5 rounded-2xl bg-[#FFF8F5] px-3.5 py-3">
              <b className="text-[13px] tracking-[0.06em] text-accent-strong">C　バースデーカラーナンバー</b>
              <span className="font-head text-[17px] font-semibold">生まれ持った、あなたの本質</span>
              <small className="text-[14.5px] leading-[1.8] text-text-soft">
                心のいちばん奥にある本心。生年月日から導くので、名前が変わっても変わりません。
              </small>
            </li>
          </ul>
          <p>同じ色が2か所に出ることもありますが、数字が違えば意味も変わります。結果には、色と数字の両方を表示しています。</p>

          <h2>色が持つちから</h2>
          <p>
            色は目で見るだけでなく、気分や行動にも影響すると考えられています。たとえば、明るい色は軽く、暗い色は重く感じたり、赤やオレンジはあたたかく、青は涼しく感じたりしますよね。わたしいろでは、あなたの数字の色を毎日の小物や洋服にとり入れて、気持ちを整えるヒントにしています。
          </p>

          <h2>数字の出し方</h2>
          <ul>
            <li>A と B は、パスポートと同じローマ字（ヘボン式）の名前から計算します。</li>
            <li>C は、生年月日（西暦）から計算します。</li>
            <li>数字は 1〜9 と、特別な数字の 11・22 のどれかになります。</li>
          </ul>

          <h2>楽しむうえでのお願い</h2>
          <p className="rounded-2xl bg-pink-soft p-3.5 text-[15px]">
            占いは、自分を知るきっかけや楽しみとしてお使いください。科学的な性格診断や職業適性検査ではありません。進路や仕事、健康など大切なことは、占いの結果だけで決めないようにしてくださいね。
          </p>
        </div>
      </section>
    </>
  );
}
