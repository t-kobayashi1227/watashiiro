"use client";

/**
 * 「好きな人との相性」ページ（aisho.html）のフォームと結果。
 * 元データ：js/page-aisho.js
 *
 * この鑑定の独自解釈（相性の読み解き）はまだ運営者の確認前（src/data/compat-profiles.ts の
 * reviewed:false）のため、運営者用デモ（URLの最後に #demo または ?demo=1）でだけ試せる。
 * 通常の訪問者には「準備中」と表示する。
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BirthSelects } from "@/components/diagnosis/BirthSelects";
import { ErrorBox } from "@/components/diagnosis/ErrorBox";
import { PaywallArea } from "@/components/premium/PaywallArea";
import { NumBadge } from "@/components/ui/NumBadge";
import { parseBirth, calcC, type ParsedBirth } from "@/lib/numerology";
import { getFree } from "@/lib/content";
import { AISHO_TITLES } from "@/lib/premium/titles";
import { useReading } from "@/lib/premium/useReading";
import { useShop } from "@/lib/member/useShop";
import { useMemberStore } from "@/lib/member/useMemberStore";
import type { NumerologyNumber } from "@/types/watashiiro";

interface Invalid {
  me?: boolean;
  partner?: boolean;
}

function PairCard({ label, birth }: { label: string; birth: ParsedBirth }) {
  const c = calcC(birth.year, birth.month, birth.day) as NumerologyNumber;
  const f = getFree(c)!;
  return (
    <div className="paper pair-card">
      <p className="vs-label">{label}</p>
      <NumBadge number={f.number} hex={f.hex} size="lg" />
      <p className="mt-1.5 flex items-center justify-center gap-2 font-head text-xl font-bold tracking-[0.1em]">
        <span className="inline-block h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: f.hex }} />
        {f.color}
      </p>
      <p className="vs-type">{f.type}</p>
    </div>
  );
}

export function AishoForm() {
  const shop = useShop();
  const store = useMemberStore();

  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [pyear, setPyear] = useState("");
  const [pmonth, setPmonth] = useState("");
  const [pday, setPday] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [invalid, setInvalid] = useState<Invalid>({});
  const [result, setResult] = useState<{ me: ParsedBirth; partner: ParsedBirth } | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (result) {
      titleRef.current?.focus();
      titleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  /* 鑑定履歴・お気に入りの「相性を占う」で戻ってきたときに、入力を復元する */
  useEffect(() => {
    if (!store.ready) return;
    const input = store.readPrefill("/aisho");
    if (!input) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(input.year ?? "");
    setMonth(input.month ?? "");
    setDay(input.day ?? "");
    setPyear(input.pyear ?? "");
    setPmonth(input.pmonth ?? "");
    setPday(input.pday ?? "");
    try {
      setResult({ me: parseBirth(input.year, input.month, input.day), partner: parseBirth(input.pyear, input.pmonth, input.pday) });
    } catch {
      /* 入力欄への反映だけ行い、再計算はあきらめる */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready]);

  const reading = useReading("aisho", result && { me: result.me, partner: result.partner, thisYear: new Date().getFullYear() }, shop);

  if (!shop.canShowDraft) {
    return (
      <section className="px-5 pt-7">
        <div className="mx-auto max-w-[760px]">
          <p className="paper empty-note">この鑑定は、ただいま準備中です。</p>
        </div>
      </section>
    );
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    const inv: Invalid = {};
    let me: ParsedBirth | null = null;
    let partner: ParsedBirth | null = null;
    try {
      me = parseBirth(year, month, day);
    } catch (err) {
      errs.push(`あなたの${(err as Error).message}`);
      inv.me = true;
    }
    try {
      partner = parseBirth(pyear, pmonth, pday);
    } catch (err) {
      errs.push(`お相手の${(err as Error).message}`);
      inv.partner = true;
    }
    setInvalid(inv);
    if (errs.length || !me || !partner) {
      setErrors(errs);
      setResult(null);
      return;
    }
    setErrors([]);
    setResult({ me, partner });
  }

  function handleReset() {
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <section className="px-5 pt-2">
        <div className="mx-auto max-w-[760px]">
          <p className="demo-badge demo-badge--warn">
            運営者用デモ：この鑑定の独自解釈はまだ確認前です（<code>運営者向け_確認事項.md</code> 3-2）。一般には表示されません。
          </p>
        </div>
      </section>
      <section className="px-0 pt-5">
        <div className="mx-auto max-w-[760px] px-5">
          <form onSubmit={handleSubmit} noValidate className="paper px-5 py-6 nav:px-8" style={{ borderRadius: "22px 26px 20px 28px / 26px 20px 28px 22px", boxShadow: "2px 3px 0 rgba(235,217,190,.6)" }}>
            <ErrorBox messages={errors} />
            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">
                あなたの生年月日
                <span className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text" style={{ border: "1px solid rgba(140,122,114,.45)" }}>
                  必須
                </span>
              </legend>
              <BirthSelects year={year} month={month} day={day} invalid={invalid.me} onChange={(f, v) => (f === "year" ? setYear(v) : f === "month" ? setMonth(v) : setDay(v))} />
            </fieldset>
            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">
                お相手の生年月日
                <span className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text" style={{ border: "1px solid rgba(140,122,114,.45)" }}>
                  必須
                </span>
              </legend>
              <BirthSelects year={pyear} month={pmonth} day={pday} invalid={invalid.partner} onChange={(f, v) => (f === "year" ? setPyear(v) : f === "month" ? setPmonth(v) : setPday(v))} />
            </fieldset>
            <button type="submit" className="btn-cake block min-h-[52px] w-full bg-berry-milk px-7 text-text">
              ふたりの相性をみる
            </button>
            <p className="mt-4 text-center text-sm text-text-soft">鑑定文をつくるため、入力内容をわたしいろのサーバーへ送ります。サーバーには保存しません。</p>
          </form>
        </div>
      </section>

      {result && (
        <section className="sponge-bg -mx-5 mt-0 px-5 pb-14 pt-8">
          <div className="mx-auto max-w-[760px]">
            <div className="mb-7 text-center">
              <p className="m-0 text-xs tracking-[0.3em] text-text-soft">YOU &amp; ME</p>
              <h2 ref={titleRef} tabIndex={-1} className="font-head text-[clamp(24px,6.4vw,30px)] outline-none">
                ふたりの相性
              </h2>
            </div>

            <div className="pair-cards">
              <PairCard label="あなたの本質" birth={result.me} />
              <span className="pair-heart" aria-hidden="true">
                ♡
              </span>
              <PairCard label="お相手の本質" birth={result.partner} />
            </div>

            <div className="teaser">
              <p className="teaser-h">ふたりの数字と色から見えてきたのは……</p>
              <p className="teaser-free">{reading.data?.teaser ?? "…"}</p>
              <p>惹かれ合う理由、すれ違いやすいポイント、仲直りのヒントまで、ここから先で読み解きます。</p>
            </div>

            <PaywallArea
              menuId="aisho"
              title="好きな人との相性徹底鑑定"
              shop={shop}
              reading={reading}
              contents={AISHO_TITLES}
              page="/aisho"
              recordLabel={`${result.me.year}年${result.me.month}月${result.me.day}日生まれ ＆ ${result.partner.year}年${result.partner.month}月${result.partner.day}日生まれ`}
              recordInput={{ year: String(result.me.year), month: String(result.me.month), day: String(result.me.day), pyear: String(result.partner.year), pmonth: String(result.partner.month), pday: String(result.partner.day) }}
            />

            <div className="result-actions mt-8 text-center">
              <button type="button" className="btn-cake inline-flex min-h-[52px] items-center justify-center bg-bg px-7 text-text" onClick={handleReset}>
                別の人とも占ってみる
              </button>
            </div>
            <p className="mt-8 rounded-2xl bg-pink-soft p-4 text-center text-sm text-text-soft">
              占いは、ふたりの関係を考えるきっかけや楽しみとしてお使いください。相性のよし悪しを決めつけるものではありません。
            </p>
          </div>
        </section>
      )}
    </>
  );
}
