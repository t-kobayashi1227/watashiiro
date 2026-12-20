import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { KaiseiForm } from "@/components/kaisei/KaiseiForm";

export const metadata: Metadata = {
  title: "もし、あの人の名字になったら？｜わたしいろ",
  description: "名字が変わると、あなたの数字や色はどう変わる？ふたつの名前から、新しい可能性を読み解きます。",
};

export default function KaiseiPage() {
  return (
    <>
      <PageHero
        kicker="IF MY NAME CHANGES"
        title={
          <>
            もし、あの人の名字に
            <br />
            なったら？
          </>
        }
        lead={
          <>
            名字が変わると、
            <br />
            あなたの数字や色はどう変わる？
            <br />
            <span className="lead--sub block">
              今のあなたと、未来のあなた。
              <br />
              ふたつの名前から、あなたの新しい可能性を読み解きます。
            </span>
          </>
        }
      />
      <div className="mx-auto -mt-2 max-w-[760px] px-5 text-center">
        <ul className="persona" aria-label="こんな方に">
          <li>好きな人がいる</li>
          <li>片思い中</li>
          <li>お付き合い中</li>
          <li>結婚を意識しはじめた</li>
          <li>結婚している</li>
          <li>旧姓と今の名字を比べたい</li>
          <li>仕事で旧姓を使うか迷っている</li>
        </ul>
      </div>
      <KaiseiForm />
    </>
  );
}
