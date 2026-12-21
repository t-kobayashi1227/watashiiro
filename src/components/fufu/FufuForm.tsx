"use client";

/**
 * 「ふたりの結婚後の相性」ページ（fufu.html）のフォームと結果。
 * 元データ：js/page-fufu.js
 *
 * この鑑定の独自解釈（相性の読み解き）はまだ運営者の確認前（src/data/compat-profiles.ts の
 * reviewed:false）のため、運営者用デモ（URLの最後に #demo または ?demo=1）でだけ試せる。
 * 通常の訪問者には「準備中」と表示する。
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BirthSelects } from "@/components/diagnosis/BirthSelects";
import { ErrorBox } from "@/components/diagnosis/ErrorBox";
import { TriangleSVG } from "@/components/diagnosis/TriangleSVG";
import { PaywallArea } from "@/components/premium/PaywallArea";
import { normalizeName, parseBirth, calcA, calcB, calcC, type ParsedBirth } from "@/lib/numerology";
import { getFree } from "@/lib/content";
import type { FufuPerson } from "@/lib/premium/fufu-premium";
import { FUFU_TITLES } from "@/lib/premium/titles";
import { useReading } from "@/lib/premium/useReading";
import { useShop } from "@/lib/member/useShop";
import { useMemberStore } from "@/lib/member/useMemberStore";
import type { NumerologyNumber, PositionKey } from "@/types/watashiiro";

interface Invalid {
  surname?: boolean;
  given?: boolean;
  psurname?: boolean;
  pgiven?: boolean;
  date?: boolean;
  pdate?: boolean;
  confirm?: boolean;
}

function PersonTriFig({ label, person }: { label: string; person: FufuPerson }) {
  const A = calcA(person.surname, person.given) as NumerologyNumber;
  const B = calcB(person.surname, person.given) as NumerologyNumber;
  const C = calcC(person.birth.year, person.birth.month, person.birth.day) as NumerologyNumber;
  const items = { A: getFree(A)!, B: getFree(B)!, C: getFree(C)! };
  return (
    <figure className="tri-fig">
      <figcaption>{label}</figcaption>
      <TriangleSVG items={items} />
      <p className="tri-name">
        {person.surname} {person.given}
      </p>
      <ul className="tri-legend">
        {(["A", "B", "C"] as PositionKey[]).map((k) => (
          <li key={k}>
            <b>{k}</b>
            {items[k].number} {items[k].color}
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function FufuForm() {
  const shop = useShop();
  const store = useMemberStore();

  const [surname, setSurname] = useState("");
  const [given, setGiven] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [psurname, setPsurname] = useState("");
  const [pgiven, setPgiven] = useState("");
  const [pyear, setPyear] = useState("");
  const [pmonth, setPmonth] = useState("");
  const [pday, setPday] = useState("");
  const [changer, setChanger] = useState<"me" | "partner">("me");
  const [confirm, setConfirm] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [invalid, setInvalid] = useState<Invalid>({});
  const [result, setResult] = useState<{ me: FufuPerson; partner: FufuPerson; changer: "me" | "partner" } | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (result) {
      titleRef.current?.focus();
      titleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  /* 鑑定履歴の「もう一度ひらく」で戻ってきたときに、入力を復元する */
  useEffect(() => {
    if (!store.ready) return;
    const input = store.readPrefill("/fufu");
    if (!input) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSurname(input.surname ?? "");
    setGiven(input.given ?? "");
    setYear(input.year ?? "");
    setMonth(input.month ?? "");
    setDay(input.day ?? "");
    setPsurname(input.psurname ?? "");
    setPgiven(input.pgiven ?? "");
    setPyear(input.pyear ?? "");
    setPmonth(input.pmonth ?? "");
    setPday(input.pday ?? "");
    setChanger(input.changer === "partner" ? "partner" : "me");
    setConfirm(true);
    try {
      setResult({
        me: { surname: input.surname ?? "", given: input.given ?? "", birth: parseBirth(input.year, input.month, input.day) },
        partner: { surname: input.psurname ?? "", given: input.pgiven ?? "", birth: parseBirth(input.pyear, input.pmonth, input.pday) },
        changer: input.changer === "partner" ? "partner" : "me",
      });
    } catch {
      /* 入力欄への反映だけ行い、再計算はあきらめる */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready]);

  const reading = useReading("fufu-aisho", result && { ...result, thisYear: new Date().getFullYear() }, shop);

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
    let s = "";
    let g = "";
    let ps = "";
    let pg = "";
    let birth: ParsedBirth | null = null;
    let pbirth: ParsedBirth | null = null;
    try {
      s = normalizeName(surname, "あなたの名字");
    } catch (err) {
      errs.push((err as Error).message);
      inv.surname = true;
    }
    try {
      g = normalizeName(given, "あなたの名前");
    } catch (err) {
      errs.push((err as Error).message);
      inv.given = true;
    }
    try {
      ps = normalizeName(psurname, "お相手の名字");
    } catch (err) {
      errs.push((err as Error).message);
      inv.psurname = true;
    }
    try {
      pg = normalizeName(pgiven, "お相手の名前");
    } catch (err) {
      errs.push((err as Error).message);
      inv.pgiven = true;
    }
    try {
      birth = parseBirth(year, month, day);
    } catch (err) {
      errs.push(`あなたの${(err as Error).message}`);
      inv.date = true;
    }
    try {
      pbirth = parseBirth(pyear, pmonth, pday);
    } catch (err) {
      errs.push(`お相手の${(err as Error).message}`);
      inv.pdate = true;
    }
    if (!confirm) {
      errs.push("ローマ字の表記がパスポートと同じか確認し、チェックを入れてください。");
      inv.confirm = true;
    }
    setInvalid(inv);
    if (errs.length || !birth || !pbirth) {
      setErrors(errs);
      setResult(null);
      return;
    }
    setErrors([]);
    setResult({ me: { surname: s, given: g, birth }, partner: { surname: ps, given: pg, birth: pbirth }, changer });
  }

  function handleReset() {
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let chgBlock: { who: string; otherName: string; bA: ReturnType<typeof getFree>; aA: ReturnType<typeof getFree>; bB: ReturnType<typeof getFree>; aB: ReturnType<typeof getFree> } | null = null;
  if (result) {
    const meChanges = result.changer === "me";
    const ch = meChanges ? result.me : result.partner;
    const other = meChanges ? result.partner : result.me;
    const who = meChanges ? "あなた" : "お相手";
    chgBlock = {
      who,
      otherName: `${other.surname} ${ch.given}`,
      bA: getFree(calcA(ch.surname, ch.given) as NumerologyNumber),
      aA: getFree(calcA(other.surname, ch.given) as NumerologyNumber),
      bB: getFree(calcB(ch.surname, ch.given) as NumerologyNumber),
      aB: getFree(calcB(other.surname, ch.given) as NumerologyNumber),
    };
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
                あなたの名前（ローマ字）
                <span className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text" style={{ border: "1px solid rgba(140,122,114,.45)" }}>
                  必須
                </span>
              </legend>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="surname" className="text-sm">
                    名字
                  </label>
                  <input id="surname" type="text" placeholder="例：SATO" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={surname} onChange={(e) => setSurname(e.target.value)} aria-invalid={invalid.surname} className="mt-1 min-h-[52px] w-full border bg-bg px-3.5 py-2.5 text-lg uppercase tracking-[0.08em] text-text placeholder:normal-case placeholder:tracking-[0.03em] placeholder:text-[#A9979F] focus:border-pencil focus:bg-white focus:shadow-[0_0_0_3px_var(--color-berry-milk)] focus:outline-none" style={{ borderColor: invalid.surname ? "#C46B6B" : "rgba(140,122,114,.55)", borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" }} />
                </div>
                <div>
                  <label htmlFor="given" className="text-sm">
                    名前
                  </label>
                  <input id="given" type="text" placeholder="例：HANA" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={given} onChange={(e) => setGiven(e.target.value)} aria-invalid={invalid.given} className="mt-1 min-h-[52px] w-full border bg-bg px-3.5 py-2.5 text-lg uppercase tracking-[0.08em] text-text placeholder:normal-case placeholder:tracking-[0.03em] placeholder:text-[#A9979F] focus:border-pencil focus:bg-white focus:shadow-[0_0_0_3px_var(--color-berry-milk)] focus:outline-none" style={{ borderColor: invalid.given ? "#C46B6B" : "rgba(140,122,114,.55)", borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" }} />
                </div>
              </div>
            </fieldset>

            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">
                あなたの生年月日
                <span className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text" style={{ border: "1px solid rgba(140,122,114,.45)" }}>
                  必須
                </span>
              </legend>
              <BirthSelects year={year} month={month} day={day} invalid={invalid.date} onChange={(f, v) => (f === "year" ? setYear(v) : f === "month" ? setMonth(v) : setDay(v))} />
            </fieldset>

            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">
                お相手の名前（ローマ字）
                <span className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text" style={{ border: "1px solid rgba(140,122,114,.45)" }}>
                  必須
                </span>
              </legend>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="psurname" className="text-sm">
                    名字
                  </label>
                  <input id="psurname" type="text" placeholder="例：TANAKA" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={psurname} onChange={(e) => setPsurname(e.target.value)} aria-invalid={invalid.psurname} className="mt-1 min-h-[52px] w-full border bg-bg px-3.5 py-2.5 text-lg uppercase tracking-[0.08em] text-text placeholder:normal-case placeholder:tracking-[0.03em] placeholder:text-[#A9979F] focus:border-pencil focus:bg-white focus:shadow-[0_0_0_3px_var(--color-berry-milk)] focus:outline-none" style={{ borderColor: invalid.psurname ? "#C46B6B" : "rgba(140,122,114,.55)", borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" }} />
                </div>
                <div>
                  <label htmlFor="pgiven" className="text-sm">
                    名前
                  </label>
                  <input id="pgiven" type="text" placeholder="例：RYO" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={pgiven} onChange={(e) => setPgiven(e.target.value)} aria-invalid={invalid.pgiven} className="mt-1 min-h-[52px] w-full border bg-bg px-3.5 py-2.5 text-lg uppercase tracking-[0.08em] text-text placeholder:normal-case placeholder:tracking-[0.03em] placeholder:text-[#A9979F] focus:border-pencil focus:bg-white focus:shadow-[0_0_0_3px_var(--color-berry-milk)] focus:outline-none" style={{ borderColor: invalid.pgiven ? "#C46B6B" : "rgba(140,122,114,.55)", borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" }} />
                </div>
              </div>
            </fieldset>

            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">
                お相手の生年月日
                <span className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text" style={{ border: "1px solid rgba(140,122,114,.45)" }}>
                  必須
                </span>
              </legend>
              <BirthSelects year={pyear} month={pmonth} day={pday} invalid={invalid.pdate} onChange={(f, v) => (f === "year" ? setPyear(v) : f === "month" ? setPmonth(v) : setPday(v))} />
            </fieldset>

            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">結婚後に名字が変わるのは</legend>
              <div className="grid gap-2">
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
                  <input type="radio" name="changer" checked={changer === "me"} onChange={() => setChanger("me")} className="h-5 w-5 accent-[#C77F7B]" />
                  わたし（お相手の名字になる）
                </label>
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
                  <input type="radio" name="changer" checked={changer === "partner"} onChange={() => setChanger("partner")} className="h-5 w-5 accent-[#C77F7B]" />
                  お相手（わたしの名字になる）
                </label>
              </div>
            </fieldset>

            <p className="mb-3 text-sm leading-[1.7] text-text-soft">名前は、パスポートと同じローマ字（ヘボン式）で、英字だけを入力してください。</p>
            <div className="mb-5">
              <label className="flex cursor-pointer items-start gap-3 bg-[#FFF7F4] p-3.5 text-[15px] leading-[1.7]" style={{ borderRadius: "16px 20px 15px 21px" }}>
                <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-0.5 h-6 w-6 flex-none accent-[#C77F7B]" aria-invalid={invalid.confirm} />
                <span>上のローマ字表記が、パスポート（ヘボン式）と同じ書き方であることを確認しました。</span>
              </label>
            </div>

            <button type="submit" className="btn-cake block min-h-[52px] w-full bg-berry-milk px-7 text-text">
              ふたりの未来を占ってみる
            </button>
            <p className="mt-4 text-center text-sm text-text-soft">鑑定文をつくるため、入力内容をわたしいろのサーバーへ送ります。サーバーには保存しません。</p>
          </form>
        </div>
      </section>

      {result && chgBlock && chgBlock.bA && chgBlock.aA && chgBlock.bB && chgBlock.aB && (
        <section className="sponge-bg -mx-5 mt-0 px-5 pb-14 pt-8">
          <div className="mx-auto max-w-[760px]">
            <div className="mb-7 text-center">
              <p className="m-0 text-xs tracking-[0.3em] text-text-soft">AFTER MARRIAGE</p>
              <h2 ref={titleRef} tabIndex={-1} className="font-head text-[clamp(24px,6.4vw,30px)] outline-none">
                ふたりの、結婚後の相性
              </h2>
            </div>

            <div className="tri-compare">
              <PersonTriFig label="あなた" person={result.me} />
              <div className="tri-arrow" aria-hidden="true">
                ♡
              </div>
              <PersonTriFig label="お相手" person={result.partner} />
            </div>

            <h3 className="sub-title">結婚後の{chgBlock.who}の名前</h3>
            <div className="chg">
              <div>
                <p className="chg-h">{chgBlock.otherName}</p>
                <ul className="chg-list chg-list--on">
                  <li>
                    <b>周りから見た{chgBlock.who}</b>
                    {chgBlock.bA.number}
                    {chgBlock.bA.number !== chgBlock.aA.number ? ` → ${chgBlock.aA.number}（${chgBlock.aA.color}）` : "（変わらない）"}
                  </li>
                  <li>
                    <b>{chgBlock.who}の考え方</b>
                    {chgBlock.bB.number}
                    {chgBlock.bB.number !== chgBlock.aB.number ? ` → ${chgBlock.aB.number}（${chgBlock.aB.color}）` : "（変わらない）"}
                  </li>
                </ul>
              </div>
            </div>

            <div className="teaser">
              <p className="teaser-h">ふたりの名前と生年月日から見えてきたのは……</p>
              <p className="teaser-free">{reading.data?.teaser ?? "…"}</p>
              <p>結婚後のふたりの相性、夫婦としての役割、9年間のバイオリズムまで、ここから先で読み解きます。</p>
            </div>

            <PaywallArea
              menuId="fufu-aisho"
              title="ふたりの結婚後の相性"
              shop={shop}
              reading={reading}
              contents={FUFU_TITLES}
              page="/fufu"
              recordLabel={`${result.me.surname} ${result.me.given} ＆ ${result.partner.surname} ${result.partner.given}`}
              recordInput={{
                surname: result.me.surname,
                given: result.me.given,
                year: String(result.me.birth.year),
                month: String(result.me.birth.month),
                day: String(result.me.birth.day),
                psurname: result.partner.surname,
                pgiven: result.partner.given,
                pyear: String(result.partner.birth.year),
                pmonth: String(result.partner.birth.month),
                pday: String(result.partner.birth.day),
                changer: result.changer,
              }}
            />

            <div className="result-actions mt-8 text-center">
              <button type="button" className="btn-cake inline-flex min-h-[52px] items-center justify-center bg-bg px-7 text-text" onClick={handleReset}>
                入力をやり直す
              </button>
            </div>
            <p className="mt-8 rounded-2xl bg-pink-soft p-4 text-center text-sm text-text-soft">
              占いは、ふたりの未来を考えるきっかけや楽しみとしてお使いください。名字が変わることで運命が決まるわけではありません。
            </p>
          </div>
        </section>
      )}
    </>
  );
}
