"use client";

/**
 * 「もし、あの人の名字になったら？」ページ（kaisei.html）のフォームと結果。
 * 元データ：js/page-kaisei.js
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BirthSelects } from "@/components/diagnosis/BirthSelects";
import { ErrorBox } from "@/components/diagnosis/ErrorBox";
import { TriangleCompare } from "@/components/kaisei/TriangleCompare";
import { PaywallArea } from "@/components/premium/PaywallArea";
import { normalizeName, parseBirth, calcA, calcB, calcC, type ParsedBirth } from "@/lib/numerology";
import { getFree, POSITIONS } from "@/lib/content";
import { useReading } from "@/lib/premium/useReading";
import { useShop } from "@/lib/member/useShop";
import { useMemberStore } from "@/lib/member/useMemberStore";
import type { FreeResult, NumerologyNumber, PositionKey } from "@/types/watashiiro";

const KAISEI_CONTENTS = [
  "名字が変わったあとのあなた",
  "新しい名字とあなたの本質の相性",
  "新しい名字で花ひらく魅力",
  "仕事と働き方の変化",
  "恋愛運・金運の流れ",
  "旧姓と新姓、それぞれの魅力",
  "結婚や新生活のタイミング",
  "未来のあなたを彩るカラー",
  "未来のあなたへのメッセージ",
];

type Invalid = { before?: boolean; after?: boolean; given?: boolean; date?: boolean; confirm?: boolean };

interface Computed {
  given: string;
  before: string;
  after: string;
  birth: ParsedBirth;
  thisYear: number;
  bA: NumerologyNumber;
  bB: NumerologyNumber;
  aA: NumerologyNumber;
  aB: NumerologyNumber;
  C: NumerologyNumber;
}

function compute(v: { given: string; before: string; after: string; birth: ParsedBirth }): Computed {
  const C = calcC(v.birth.year, v.birth.month, v.birth.day) as NumerologyNumber;
  return {
    given: v.given,
    before: v.before,
    after: v.after,
    birth: v.birth,
    thisYear: new Date().getFullYear(),
    bA: calcA(v.before, v.given) as NumerologyNumber,
    bB: calcB(v.before, v.given) as NumerologyNumber,
    aA: calcA(v.after, v.given) as NumerologyNumber,
    aB: calcB(v.after, v.given) as NumerologyNumber,
    C,
  };
}

function toPreview(v: string): string {
  let s = v || "";
  if (s.normalize) s = s.normalize("NFKC");
  return s.trim().toUpperCase();
}

/** 元データ：js/page-kaisei.js（updatePreview） */
function KaiseiNamePreview({ before, after, given }: { before: string; after: string; given: string }) {
  const b = toPreview(before);
  const a = toPreview(after);
  const g = toPreview(given);
  const isEmpty = !(b || a || g);
  return (
    <p
      className={`mt-3.5 rounded-xl border border-dashed border-[rgba(140,122,114,0.5)] bg-[#FFF7F4] p-3.5 text-center font-head break-all ${
        isEmpty ? "text-sm font-normal tracking-[0.03em] text-text-soft" : "text-[22px] font-bold tracking-[0.14em] text-text"
      }`}
      style={{ borderRadius: "16px 20px 15px 21px" }}
      aria-live="polite"
    >
      {isEmpty ? "ここに入力した表記が表示されます" : `${b || "＿＿"} ${g || "＿＿"} → ${a || "＿＿"} ${g || "＿＿"}`}
    </p>
  );
}

function ChangeChips({ x }: { x: Computed }) {
  const P = POSITIONS;
  const rows: [PositionKey, number, number][] = [
    ["A", x.bA, x.aA],
    ["B", x.bB, x.aB],
  ];
  const changed = rows.filter((r) => r[1] !== r[2]);
  const kept = rows.filter((r) => r[1] === r[2]);
  return (
    <div className="chg">
      {changed.length > 0 && (
        <div>
          <p className="chg-h">変わった数字</p>
          <ul className="chg-list chg-list--on">
            {changed.map((r) => (
              <li key={r[0]}>
                <b>{P[r[0]].short}</b>
                {r[1]} → {r[2]}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <p className="chg-h">変わらない数字</p>
        <ul className="chg-list">
          {kept.map((r) => (
            <li key={r[0]}>
              <b>{P[r[0]].short}</b>
              {r[1]}
            </li>
          ))}
          <li>
            <b>{P.C.short}</b>
            {x.C}
          </li>
        </ul>
      </div>
    </div>
  );
}

function BriefRow({ posKey, before, after }: { posKey: PositionKey; before: FreeResult; after: FreeResult }) {
  const P = POSITIONS[posKey];
  return (
    <section className="paper brief">
      <p className="pos-tag">
        <span className="pos-tag__key">{posKey}</span>
        {P.name}
      </p>
      <h3>{P.label}</h3>
      {before.number === after.number ? (
        <p>
          名字が変わっても「{after.type}」（{after.number}・{after.color}）のまま。今のあなたらしさが、そのまま続きます。
        </p>
      ) : (
        <p>
          「{before.type}」（{before.number}・{before.color}）から、「{after.type}」（{after.number}・{after.color}）へ。
          {after.plus && `新しい名字では、${after.plus.slice(0, 2).map((t) => `「${t}」`).join("")}といった面が表れやすくなりそうです。`}
        </p>
      )}
    </section>
  );
}

export function KaiseiForm() {
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const [given, setGiven] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [invalid, setInvalid] = useState<Invalid>({});
  const [result, setResult] = useState<Computed | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shop = useShop();
  const store = useMemberStore();

  useEffect(() => {
    if (result) {
      titleRef.current?.focus();
      titleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  /* 鑑定履歴の「もう一度ひらく」・お気に入りからの移動で、入力を復元する */
  useEffect(() => {
    if (!store.ready) return;
    const input = store.readPrefill("/kaisei");
    if (!input) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBefore(input.before ?? "");
    setAfter(input.after ?? "");
    setGiven(input.given ?? "");
    setYear(input.year ?? "");
    setMonth(input.month ?? "");
    setDay(input.day ?? "");
    setConfirm(true);
    try {
      const birth = parseBirth(input.year, input.month, input.day);
      setResult(compute({ given: input.given ?? "", before: input.before ?? "", after: input.after ?? "", birth }));
    } catch {
      /* 入力欄への反映だけ行い、再計算はあきらめる */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    const inv: Invalid = {};
    let b = "";
    let a = "";
    let g = "";
    try {
      b = normalizeName(before, "今の名字");
    } catch (err) {
      errs.push((err as Error).message);
      inv.before = true;
    }
    try {
      a = normalizeName(after, "比べたい名字");
    } catch (err) {
      errs.push((err as Error).message);
      inv.after = true;
    }
    try {
      g = normalizeName(given, "名前");
    } catch (err) {
      errs.push((err as Error).message);
      inv.given = true;
    }
    let birth: ParsedBirth | null = null;
    try {
      birth = parseBirth(year, month, day);
    } catch (err) {
      errs.push((err as Error).message);
      inv.date = true;
    }
    if (!confirm) {
      errs.push("ローマ字の表記がパスポートと同じか確認し、チェックを入れてください。");
      inv.confirm = true;
    }
    setInvalid(inv);
    if (errs.length || !birth) {
      setErrors(errs);
      setResult(null);
      return;
    }
    setErrors([]);
    setResult(compute({ given: g, before: b, after: a, birth }));
  }

  function handleReset() {
    setBefore("");
    setAfter("");
    setGiven("");
    setYear("");
    setMonth("");
    setDay("");
    setConfirm(false);
    setErrors([]);
    setInvalid({});
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const reading = useReading(
    "kaisei-premium",
    result && { given: result.given, before: result.before, after: result.after, birth: result.birth, thisYear: result.thisYear },
    shop,
  );
  const bA = result ? getFree(result.bA)! : null;
  const aA = result ? getFree(result.aA)! : null;

  const inputClass =
    "mt-1 min-h-[52px] w-full border bg-bg px-3.5 py-2.5 text-lg uppercase tracking-[0.08em] text-text placeholder:normal-case placeholder:tracking-[0.03em] placeholder:text-[#A9979F] focus:border-pencil focus:bg-white focus:shadow-[0_0_0_3px_var(--color-berry-milk)] focus:outline-none";
  const fieldStyle = (bad?: boolean) => ({
    borderColor: bad ? "#C46B6B" : "rgba(140,122,114,.55)",
    backgroundColor: bad ? "#FFF6F4" : undefined,
    borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px",
  });

  return (
    <>
      <section className="px-0 pt-7">
        <div className="mx-auto max-w-[760px] px-5">
          <form onSubmit={handleSubmit} noValidate className="paper px-5 py-6 nav:px-8" style={{ borderRadius: "22px 26px 20px 28px / 26px 20px 28px 22px", boxShadow: "2px 3px 0 rgba(235,217,190,.6)" }}>
            <ErrorBox messages={errors} />
            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">
                名前（ローマ字）
                <span className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text" style={{ border: "1px solid rgba(140,122,114,.45)" }}>
                  必須
                </span>
              </legend>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="before" className="text-sm">
                    今の名字
                  </label>
                  <input id="before" type="text" placeholder="例：SATO" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={before} onChange={(e) => setBefore(e.target.value)} className={inputClass} style={fieldStyle(invalid.before)} aria-invalid={invalid.before} />
                </div>
                <div>
                  <label htmlFor="after" className="text-sm">
                    比べたい名字
                  </label>
                  <input id="after" type="text" placeholder="例：TANAKA" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={after} onChange={(e) => setAfter(e.target.value)} className={inputClass} style={fieldStyle(invalid.after)} aria-invalid={invalid.after} />
                </div>
              </div>
              <p className="mt-1.5 text-sm leading-[1.7] text-text-soft">「比べたい名字」には、あの人の名字、結婚後の名字、旧姓などを入れてみてください。</p>
              <div className="mt-3">
                <label htmlFor="given" className="text-sm">
                  名前
                </label>
                <input id="given" type="text" placeholder="例：HANA" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={given} onChange={(e) => setGiven(e.target.value)} className={inputClass} style={fieldStyle(invalid.given)} aria-invalid={invalid.given} />
              </div>
              <p className="mt-1.5 text-sm leading-[1.7] text-text-soft">パスポートと同じローマ字（ヘボン式）で、英字だけを入力してください。</p>
              <details className="mt-2.5 text-[15px]">
                <summary className="flex min-h-11 cursor-pointer items-center text-accent-strong">ローマ字の書き方のポイント</summary>
                <ul className="mt-1 list-disc pl-[1.2em] leading-[1.8]">
                  <li>のばす音の「O」「U」は書きません（例：おおの → ONO、さいとう → SAITO）</li>
                  <li>B・M・P の前の「ん」は M にします（例：なんば → NAMBA）</li>
                  <li>小さい「っ」は次の文字を重ねます（例：べっぷ → BEPPU）。CH の前は T（例：はっちょう → HATCHO）</li>
                </ul>
              </details>
              <p className="mt-3.5 text-center font-head text-[13px] text-text-soft">この表記で占います</p>
              <KaiseiNamePreview before={before} after={after} given={given} />
            </fieldset>

            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">
                生年月日
                <span className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text" style={{ border: "1px solid rgba(140,122,114,.45)" }}>
                  必須
                </span>
              </legend>
              <BirthSelects year={year} month={month} day={day} invalid={invalid.date} onChange={(f, v) => (f === "year" ? setYear(v) : f === "month" ? setMonth(v) : setDay(v))} />
              <p className="mt-1.5 text-sm leading-[1.7] text-text-soft">生まれ持った本質（バースデーカラーナンバー）は、名字が変わっても変わりません。</p>
            </fieldset>

            <div className="mb-5">
              <label className="flex cursor-pointer items-start gap-3 bg-[#FFF7F4] p-3.5 text-[15px] leading-[1.7]" style={{ borderRadius: "16px 20px 15px 21px" }}>
                <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-0.5 h-6 w-6 flex-none accent-[#C77F7B]" aria-invalid={invalid.confirm} />
                <span>上のローマ字表記が、パスポート（ヘボン式）と同じ書き方であることを確認しました。</span>
              </label>
            </div>

            <button type="submit" className="btn-cake block min-h-[52px] w-full bg-berry-milk px-7 text-text">
              未来のわたしを占ってみる
            </button>
            <p className="mt-4 text-center text-sm text-text-soft">鑑定文をつくるため、入力内容をわたしいろのサーバーへ送ります。サーバーには保存しません。</p>
          </form>
        </div>
      </section>

      {result && bA && aA && (
        <section className="sponge-bg -mx-5 mt-0 px-5 pb-14 pt-8">
          <div className="mx-auto max-w-[760px]">
            <div className="mb-7 text-center">
              <p className="m-0 text-xs tracking-[0.3em] text-text-soft">TWO NAMES</p>
              <h2 ref={titleRef} tabIndex={-1} className="font-head text-[clamp(24px,6.4vw,30px)] outline-none">
                ふたつの名前の、あなた
              </h2>
              <p className="mt-2 font-head text-[15px] tracking-[0.1em] text-text-soft">
                {result.before} {result.given} と {result.after} {result.given}
              </p>
            </div>

            <TriangleCompare before={result.before} after={result.after} given={result.given} bA={result.bA} bB={result.bB} aA={result.aA} aB={result.aB} C={result.C} />
            <ChangeChips x={result} />

            <h3 className="sub-title">名字が変わると、こう変わる</h3>
            <BriefRow posKey="A" before={bA} after={aA} />
            <BriefRow posKey="B" before={getFree(result.bB)!} after={getFree(result.aB)!} />

            <div className="teaser">
              <p className="teaser-h">{aA.color !== bA.color ? "あなたの名前に、新しい色が加わりました。" : "新しい名字でも、あなたの名前の色は変わりません。"}</p>
              <p>
                これまでのあなたが大切にしてきた「{bA.type}」の魅力に、
                {bA.number !== aA.number ? `新しい名字が持つ「${aA.type}」の個性が重なります。` : "新しい名字でも、同じ個性が寄りそいます。"}
              </p>
              <p>そして、あなたの生まれ持った本質と新しい名字の組み合わせから見えてきたのは……</p>
              <p className="teaser-free">{reading.data?.teaser ?? "…"}</p>
            </div>
            <PaywallArea
              menuId="kaisei-premium"
              title="あの人の名字になったら？ 詳細鑑定"
              shop={shop}
              reading={reading}
              contents={KAISEI_CONTENTS}
              page="/kaisei"
              recordLabel={`${result.before} ${result.given} → ${result.after} ${result.given}（${result.birth.year}年${result.birth.month}月${result.birth.day}日生まれ）`}
              recordInput={{ before: result.before, after: result.after, given: result.given, year: String(result.birth.year), month: String(result.birth.month), day: String(result.birth.day) }}
            />

            <div className="result-actions mt-8 text-center">
              <button type="button" className="btn-cake inline-flex min-h-[52px] items-center justify-center bg-bg px-7 text-text" onClick={handleReset}>
                別の名字でも占ってみる
              </button>
            </div>
            <p className="mt-4 text-sm text-text-soft">どちらの数字がよい・悪いということはありません。それぞれの数字に、それぞれの魅力があります。</p>
            <p className="mt-8 rounded-2xl bg-pink-soft p-4 text-center text-sm text-text-soft">
              占いは自分を知るきっかけや楽しみとしてお使いください。名字が変わることで運命が決まるわけではありません。名前のことは、ご自身やご家族の気持ちを大切にしてくださいね。
            </p>
          </div>
        </section>
      )}
    </>
  );
}
