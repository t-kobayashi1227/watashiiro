"use client";

/**
 * 運勢・バイオリズムページ（fortune.html）のフォームと結果。
 * 元データ：js/page-fortune.js
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BirthSelects } from "@/components/diagnosis/BirthSelects";
import { ErrorBox } from "@/components/diagnosis/ErrorBox";
import { BioHeadCard, MasterNote } from "@/components/fortune/BioHeadCard";
import { CycleChart } from "@/components/fortune/CycleChart";
import { PaywallArea } from "@/components/premium/PaywallArea";
import { parseBirth, calcYearBio, calcSocialBio, calcDayBio, calcC, type ParsedBirth } from "@/lib/numerology";
import { getBio } from "@/lib/content";
import { useReading } from "@/lib/premium/useReading";
import { useShop } from "@/lib/member/useShop";
import { useMemberStore } from "@/lib/member/useMemberStore";
import type { NumerologyNumber } from "@/types/watashiiro";

const BIORHYTHM_CONTENTS = [
  "あなたの9年サイクルの今",
  "これからの9年、1年ずつ（恋愛・仕事・健康）",
  "恋愛運・金運の9年",
  "9年の中の「ここぞ」の年",
  "月ごとの運勢",
  "あなたの本質と、9年の流れのつきあい方",
  "これからのあなたへのメッセージ",
];

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function DayResult({ bcn, value }: { bcn: NumerologyNumber; value: string }) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return <p className="note-soft">日付を選んでください。</p>;

  let dn: NumerologyNumber | null = null;
  let errorMessage: string | null = null;
  try {
    dn = calcDayBio(Number(m[1]), Number(m[2]), Number(m[3]), bcn) as NumerologyNumber;
  } catch (err) {
    errorMessage = (err as Error).message;
  }

  if (errorMessage !== null || dn === null) {
    return <p className="note-soft">{errorMessage}</p>;
  }
  const db = getBio(dn)!;
  return (
    <div className="paper bio-card">
      <BioHeadCard bio={db} label={`${Number(m[2])}月${Number(m[3])}日の日バイオリズム数`} unit="時期" showSeason={false} />
      <p style={{ margin: "12px 0 0" }}>{db.summary ?? "準備中です"}</p>
      <MasterNote n={dn} />
    </div>
  );
}

export function FortuneForm() {
  /* new Date() はプリレンダー時に評価できないため、マウント後にクライアント側だけで読む */
  const [thisYear, setThisYear] = useState(0);
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [targetYear, setTargetYear] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [me, setMe] = useState<ParsedBirth | null>(null);
  const [dayInput, setDayInput] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shop = useShop();
  const store = useMemberStore();

  useEffect(() => {
    /* new Date() はプリレンダー時に評価できないため、マウント後にクライアント側だけで読む（Next.jsの推奨対応） */
    const y = new Date().getFullYear();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThisYear(y);
    setTargetYear(String(y));
    setDayInput(todayStr());
  }, []);

  /* 鑑定履歴の「もう一度ひらく」で戻ってきたときに、入力を復元する */
  useEffect(() => {
    if (!store.ready) return;
    const input = store.readPrefill("/fortune");
    if (!input) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(input.year ?? "");
    setMonth(input.month ?? "");
    setDay(input.day ?? "");
    if (input.targetYear) setTargetYear(input.targetYear);
    try {
      setMe(parseBirth(input.year, input.month, input.day));
    } catch {
      /* 入力欄への反映だけ行い、再計算はあきらめる */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const parsed = parseBirth(year, month, day);
      setErrors([]);
      setMe(parsed);
    } catch (err) {
      setMe(null);
      setErrors([(err as Error).message]);
    }
  }

  useEffect(() => {
    if (me) {
      titleRef.current?.focus();
      titleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [me]);

  const Y = Number(targetYear);
  const bcn = me ? (calcC(me.year, me.month, me.day) as NumerologyNumber) : null;
  const yearNo = me ? (calcYearBio(Y, me.month, me.day) as NumerologyNumber) : null;
  const yb = yearNo ? getBio(yearNo) : null;
  const reading = useReading("biorhythm-9", me && { birth: me, startYear: Y }, shop);
  const sn = me ? (calcSocialBio(Y) as NumerologyNumber) : null;
  const sb = sn ? getBio(sn) : null;

  const yearOptions = [];
  for (let y = thisYear - 10; y <= thisYear + 10; y++) yearOptions.push(y);

  return (
    <>
      <section className="px-0 pt-7">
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
              <BirthSelects year={year} month={month} day={day} onChange={(f, v) => (f === "year" ? setYear(v) : f === "month" ? setMonth(v) : setDay(v))} />
            </fieldset>
            <div className="mb-5">
              <label htmlFor="targetYear" className="mb-2 block font-head text-base font-bold">
                調べたい年
              </label>
              <select
                id="targetYear"
                value={targetYear}
                onChange={(e) => setTargetYear(e.target.value)}
                className="min-h-[52px] w-full border bg-bg px-3.5 py-2.5 text-lg text-text"
                style={{ borderColor: "rgba(140,122,114,.55)", borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" }}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}年
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-cake block min-h-[52px] w-full bg-berry-milk px-7 text-text">
              運勢をみる
            </button>
            <p className="mt-4 text-center text-sm text-text-soft">鑑定文をつくるため、入力内容をわたしいろのサーバーへ送ります。サーバーには保存しません。</p>
          </form>
        </div>
      </section>

      {me && bcn && yb && sb && (
        <section className="sponge-bg -mx-5 mt-0 px-5 pb-14 pt-8">
          <div className="mx-auto max-w-[760px]">
            <div className="mb-7 text-center">
              <p className="m-0 text-xs tracking-[0.3em] text-text-soft">YOUR YEAR</p>
              <h2 ref={titleRef} tabIndex={-1} className="font-head text-[clamp(24px,6.4vw,30px)] outline-none">
                あなたの{Y}年
              </h2>
              <p className="mt-2 font-head text-[15px] tracking-[0.1em] text-text-soft">
                {me.year}年{me.month}月{me.day}日生まれの方
              </p>
            </div>

            <div className="paper bio-card">
              <BioHeadCard bio={yb} label={`${Y}年の年バイオリズム数`} />
              <MasterNote n={yearNo!} />
              {yb.summary && <p className="bio-summary">{yb.summary}</p>}
            </div>
            <p className="jump-prem">
              <a href="#prem-anchor">この年の恋愛・仕事・健康と、月ごとの運勢は「プレミアム鑑定」で</a>
            </p>

            <section className="sub-sec" aria-labelledby="h-cycle">
              <h3 id="h-cycle" className="sub-title">
                9年の流れ
              </h3>
              <p className="note-soft" style={{ marginTop: 0 }}>
                数秘では、人生は9年ごとの大きな流れをくり返していると考えます。木が種から育ち、花を咲かせ、実を結び、また土に返っていくように、1年ごとに「季節」が移り変わっていきます。今がどんな時期かを知っておくと、流れを上手に活かしやすくなります。
              </p>
              <CycleChart key={`${me.year}-${me.month}-${me.day}-${Y}`} birth={me} startYear={Y} />
              <p className="note-soft">運気がゆるやかな時期でも、毎日よくないことが起きるわけではありません。前の年の過ごし方が次の年につながっていくので、どの時期も意味のあるひとつの通過点です。</p>
            </section>

            <section className="sub-sec" aria-labelledby="h-day">
              <h3 id="h-day" className="sub-title">
                日の運勢
              </h3>
              <label className="day-pick">
                調べたい日
                <input type="date" value={dayInput} onChange={(e) => setDayInput(e.target.value)} min="1900-01-01" max="2100-12-31" />
              </label>
              <div aria-live="polite">
                <DayResult bcn={bcn} value={dayInput} />
              </div>
            </section>

            <section className="sub-sec" aria-labelledby="h-social">
              <h3 id="h-social" className="sub-title">
                世の中の流れ（{Y}年）
              </h3>
              <div className="paper bio-card">
                <BioHeadCard bio={sb} label="社会バイオリズム数" />
                <p className="note-soft" style={{ marginTop: 12 }}>
                  {Y}年の世の中は「{sb.keyword}」の流れ。社会全体の空気を知るヒントとして、あなた自身の流れとあわせて見てみてください。
                </p>
              </div>
            </section>

            <div id="prem-anchor" className="teaser">
              <p className="teaser-h">あなたの9年は、どんな物語？</p>
              <p>ここまでは、{Y}年のあらすじ。ここから先は、9年間を1年ずつ、恋愛・仕事・健康まで読み解きます。</p>
              <p className="teaser-free">{reading.data?.teaser ?? "…"}</p>
            </div>
            <PaywallArea
              menuId="biorhythm-9"
              title="人生の9年間のバイオリズム詳細鑑定"
              shop={shop}
              reading={reading}
              contents={BIORHYTHM_CONTENTS}
              page="/fortune"
              recordLabel={`${me.year}年${me.month}月${me.day}日生まれ・${Y}年`}
              recordInput={{ year: String(me.year), month: String(me.month), day: String(me.day), targetYear: String(Y) }}
            />

            <div className="result-actions mt-8 text-center">
              <button
                type="button"
                className="btn-cake inline-flex min-h-[52px] items-center justify-center bg-bg px-7 text-text"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                別の年・別の日で調べる
              </button>
            </div>
            <p className="mt-8 rounded-2xl bg-pink-soft p-4 text-center text-sm text-text-soft">占いは自己理解・娯楽の参考です。将来の出来事を決めつけるものではありません。</p>
          </div>
        </section>
      )}
    </>
  );
}
