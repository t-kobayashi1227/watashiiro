import Link from "next/link";
import { CakeRim } from "@/components/cake/CakeRim";
import { CakeSlices } from "@/components/cake/CakeSlices";
import { DripEdge } from "@/components/cake/DripEdge";
import { Edge } from "@/components/cake/Edge";
import { FallingBerry } from "@/components/cake/FallingBerry";
import { PencilUnderline } from "@/components/cake/PencilUnderline";
import { SliceFig } from "@/components/cake/SliceFig";
import { Logo } from "@/components/layout/Logo";
import { Reveal } from "@/components/ui/Reveal";
import { Palette } from "@/components/zukan/Palette";
import { listAll } from "@/lib/content";

export default function HomePage() {
  const all = listAll();

  return (
    <>
      {/* ① ケーキの上（ホイップクリームの面） */}
      <section className="relative pb-[72px] text-center">
        <CakeRim parade />
        <div className="mx-auto max-w-[760px] px-5">
          <h1 className="my-2">
            <Logo text="わたしいろ" hero />
          </h1>
          <PencilUnderline className="mx-auto -mt-1.5 mb-5 h-[10px] w-[120px] text-accent" />
          <p className="m-0 mb-[18px] font-head text-xs tracking-[0.32em] text-text-soft">NUMEROLOGY &amp; COLOR</p>
          <p className="mb-5 font-head text-[clamp(18px,4.6vw,22px)] tracking-[0.12em]">数字と色で、本当の自分に出会う。</p>
          <p className="mx-auto mb-8 max-w-[26em] text-text-soft">
            名前と生年月日から、
            <br />
            あなたの中にある3つの数字と色を
            <br />
            みつけましょう。
          </p>
          <div className="flex flex-col justify-center gap-3 nav:flex-row">
            <Link href="/diagnosis" className="btn-cake inline-flex min-h-[52px] items-center justify-center bg-berry-milk px-7 text-text">
              総合診断をはじめる
            </Link>
            <Link href="/birthday" className="btn-cake inline-flex min-h-[52px] items-center justify-center bg-bg px-7 text-text">
              誕生日だけで診断
            </Link>
          </div>
        </div>
      </section>

      {/* ② クリームの層：3つの数字 */}
      <section className="relative px-5 py-16">
        <Edge symbolId="cloud" viewBox="0 0 120 68" side="l" top={40} />
        <Edge symbolId="cloud" viewBox="0 0 120 68" side="r" top={260} />
        <div className="mx-auto max-w-[760px]">
          <div className="mb-7 text-center">
            <p className="m-0 mb-1.5 font-head text-xs tracking-[0.28em] text-text-soft">THREE NUMBERS</p>
            <h2 className="text-[clamp(23px,6vw,28px)] font-head">3つの数字でわかること</h2>
            <p className="mt-2.5 text-text-soft">
              結果は、三角形のケーキのように
              <br />
              上段・中段・下段の3つの層で表します。
            </p>
          </div>
          <SliceFig />
          <ul className="m-0 grid gap-4 p-0 list-none">
            <Reveal as="li" className="paper grid grid-cols-[48px_1fr] items-start gap-3.5 px-[18px] pb-4 pt-[18px]">
              <svg viewBox="0 0 64 50" className="h-12 w-12" aria-hidden="true">
                <use href="#rosette" />
              </svg>
              <div>
                <span className="text-[13px] tracking-[0.1em] text-accent-strong">A　姓名数（いちばん上の段）</span>
                <strong className="block font-head text-lg font-semibold">周りから見たあなた</strong>
                <p className="mt-1 text-[15px] leading-[1.8] text-text-soft">人に見せている自分や、社会の中でのあなた。名前から導きます。</p>
              </div>
            </Reveal>
            <Reveal
              as="li"
              className="paper grid grid-cols-[48px_1fr] items-start gap-3.5 px-[18px] pb-4 pt-[18px]"
              style={{ transform: "rotate(-.4deg)" }}
            >
              <svg viewBox="0 0 50 52" className="h-12 w-12" aria-hidden="true">
                <use href="#slice" />
              </svg>
              <div>
                <span className="text-[13px] tracking-[0.1em] text-accent-strong">B　イニシャル数（まんなかの段）</span>
                <strong className="block font-head text-lg font-semibold">無意識にあらわれる、あなたの考え方</strong>
                <p className="mt-1 text-[15px] leading-[1.8] text-text-soft">
                  知らず知らずのうちに身についた、ものごとの受けとめ方。名前の頭文字から導きます。
                </p>
              </div>
            </Reveal>
            <Reveal
              as="li"
              className="paper grid grid-cols-[48px_1fr] items-start gap-3.5 px-[18px] pb-4 pt-[18px]"
              style={{ transform: "rotate(.35deg)" }}
            >
              <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
                <use href="#sponge" />
              </svg>
              <div>
                <span className="text-[13px] tracking-[0.1em] text-accent-strong">C　バースデーカラーナンバー（いちばん下の段）</span>
                <strong className="block font-head text-lg font-semibold">生まれ持った、あなたの本質</strong>
                <p className="mt-1 text-[15px] leading-[1.8] text-text-soft">心のいちばん奥にある本心。生年月日から導くので、誕生日だけでもわかります。</p>
              </div>
            </Reveal>
          </ul>
        </div>
      </section>

      <DripEdge seed={1} />

      {/* ③ スポンジの層：11の数字と色 */}
      <section className="sponge-bg px-5 py-16">
        <div className="mx-auto max-w-[760px]">
          <div className="mb-7 text-center">
            <p className="m-0 mb-1.5 font-head text-xs tracking-[0.28em] text-text-soft">NUMBERS &amp; COLORS</p>
            <h2 className="text-[clamp(23px,6vw,28px)] font-head">11の数字と色</h2>
            <p className="mt-2.5 text-text-soft">タップすると、数字図鑑でくわしく見られます。</p>
          </div>
          <Palette items={all} />
          <div className="mt-7 flex flex-col justify-center gap-3 nav:flex-row">
            <Link href="/numbers" className="btn-cake inline-flex min-h-[52px] items-center justify-center bg-bg px-7 text-text">
              数字図鑑へ
            </Link>
            <Link href="/colors" className="btn-cake inline-flex min-h-[52px] items-center justify-center bg-bg px-7 text-text">
              色図鑑へ
            </Link>
          </div>
        </div>
      </section>

      <CakeSlices />

      {/* ④ 入口 */}
      <section className="px-5 pb-16 pt-10">
        <div className="mx-auto max-w-[760px]">
          <div className="mb-7 text-center">
            <p className="m-0 mb-1.5 font-head text-xs tracking-[0.28em] text-text-soft">START</p>
            <h2 className="text-[clamp(23px,6vw,28px)] font-head">どちらから はじめますか</h2>
          </div>
          <div className="grid gap-[18px] nav:grid-cols-2">
            <Reveal as="div" className="paper flex flex-col px-5 pb-[22px] pt-[26px] text-center">
              <svg viewBox="0 0 60 66" className="mx-auto mb-2 block h-[76px] w-[76px]" aria-hidden="true">
                <use href="#berry" />
              </svg>
              <h3 className="mb-1.5 font-head text-xl">総合診断</h3>
              <p className="mb-[18px] text-[15px] text-text-soft">
                ローマ字の名前と生年月日から、
                <br />
                A・B・C の3つの数字と色を。
              </p>
              <Link
                href="/diagnosis"
                className="btn-cake mt-auto flex min-h-[52px] items-center justify-center bg-berry-milk px-7 text-text"
              >
                総合診断へ
              </Link>
            </Reveal>
            <Reveal as="div" className="paper flex flex-col px-5 pb-[22px] pt-[26px] text-center">
              <svg viewBox="0 0 24 96" className="mx-auto mb-2 block h-[76px] w-[20px]" aria-hidden="true">
                <use href="#candle" />
              </svg>
              <h3 className="mb-1.5 font-head text-xl">誕生日だけで診断</h3>
              <p className="mb-[18px] text-[15px] text-text-soft">
                生年月日だけで、深層意識の
                <br />
                バースデーカラーを。
              </p>
              <Link href="/birthday" className="btn-cake mt-auto flex min-h-[52px] items-center justify-center bg-bg px-7 text-text">
                誕生日診断へ
              </Link>
            </Reveal>
            <Reveal as="div" className="paper flex flex-col px-5 pb-[22px] pt-[26px] text-center">
              <svg viewBox="0 0 50 52" className="mx-auto mb-2 block h-[76px] w-[76px]" aria-hidden="true">
                <use href="#slice" />
              </svg>
              <h3 className="mb-1.5 font-head text-xl">運勢とバイオリズム</h3>
              <p className="mb-[18px] text-[15px] text-text-soft">
                9年周期の流れから、
                <br />
                年・月・日の運勢を。
              </p>
              <Link href="/fortune" className="btn-cake mt-auto flex min-h-[52px] items-center justify-center bg-bg px-7 text-text">
                運勢をみる
              </Link>
            </Reveal>
            <Reveal as="div" className="paper flex flex-col px-5 pb-[22px] pt-[26px] text-center">
              <svg viewBox="0 0 64 50" className="mx-auto mb-2 block h-[76px] w-[76px]" aria-hidden="true">
                <use href="#rosette" />
              </svg>
              <h3 className="mb-1.5 font-head text-xl">もし、あの人の名字になったら？</h3>
              <p className="mb-[18px] text-[15px] text-text-soft">
                名字が変わると、あなたの数字や色はどう変わる？
                <br />
                今のあなたと、未来のあなたを読み解きます。
              </p>
              <Link
                href="/kaisei"
                className="btn-cake mt-auto flex min-h-[52px] items-center justify-center bg-berry-milk px-7 text-text"
              >
                未来のわたしを占ってみる
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <DripEdge seed={2} />

      {/* ⑤ 免責 */}
      <section className="sponge-bg px-5 pb-14 pt-10">
        <div className="mx-auto max-w-[760px]">
          <p
            className="m-0 border border-dashed border-[rgba(140,122,114,0.45)] bg-[rgba(255,254,251,0.8)] p-4 text-center text-sm text-text-soft"
            style={{ borderRadius: "18px 22px 16px 24px" }}
          >
            占いは自己理解・娯楽の参考です。科学的な性格診断や職業適性検査ではありません。
            <br />
            入力した名前・生年月日は保存・送信されません。
          </p>
        </div>
      </section>

      <FallingBerry />
    </>
  );
}
