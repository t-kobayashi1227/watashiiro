"use client";

/**
 * 「今月のわたし」ページ（monthly.html）のフォームと結果。
 * 元データ：js/page-monthly.js
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BirthSelects } from "@/components/diagnosis/BirthSelects";
import { ErrorBox } from "@/components/diagnosis/ErrorBox";
import { BioHeadCard } from "@/components/fortune/BioHeadCard";
import { PaywallArea } from "@/components/premium/PaywallArea";
import { Calendar } from "@/components/monthly/Calendar";
import { parseBirth, calcC, calcDayBio, type ParsedBirth } from "@/lib/numerology";
import { getBio } from "@/lib/content";
import { useReading } from "@/lib/premium/useReading";
import { siteConfig } from "@/lib/config";
import { useShop } from "@/lib/member/useShop";
import { useMemberStore } from "@/lib/member/useMemberStore";
import type { NumerologyNumber } from "@/types/watashiiro";

const MONTHLY_CONTENTS = ["今日のわたし", "今月のわたし", "今月の恋愛運", "今月の仕事運・金運", "来月の運勢", "運気カレンダー"];

function todayObj() {
  const d = new Date();
  return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
}

export function MonthlyForm() {
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [me, setMe] = useState<ParsedBirth | null>(null);
  /* new Date() はプリレンダー時に評価できないため、マウント後にクライアント側だけで読む */
  const [t, setT] = useState<{ y: number; m: number; d: number } | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shop = useShop();
  const store = useMemberStore();

  useEffect(() => {
    /* new Date() はプリレンダー時に評価できないため、マウント後にクライアント側だけで読む（Next.jsの推奨対応） */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setT(todayObj());
  }, []);

  /* 鑑定履歴・お気に入りの「今月の運勢」で戻ってきたときに、入力を復元する */
  useEffect(() => {
    if (!store.ready) return;
    const input = store.readPrefill("/monthly");
    if (!input) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(input.year ?? "");
    setMonth(input.month ?? "");
    setDay(input.day ?? "");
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
      setMe(parseBirth(year, month, day));
      setErrors([]);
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

  const bcn = me ? (calcC(me.year, me.month, me.day) as NumerologyNumber) : null;
  const dn = me && bcn && t ? (calcDayBio(t.y, t.m, t.d, bcn) as NumerologyNumber) : null;
  const db = dn ? getBio(dn) : null;
  const reading = useReading("monthly", me && t && { birth: me, today: { year: t.y, month: t.m, day: t.d } }, shop);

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
            <button type="submit" className="btn-cake block min-h-[52px] w-full bg-berry-milk px-7 text-text">
              今月のわたしを見る
            </button>
            <p className="mt-4 text-center text-sm text-text-soft">鑑定文をつくるため、入力内容をわたしいろのサーバーへ送ります。サーバーには保存しません。</p>
          </form>
        </div>
      </section>

      {me && bcn && db && t && (
        <section className="sponge-bg -mx-5 mt-0 px-5 pb-14 pt-8">
          <div className="mx-auto max-w-[760px]">
            <div className="mb-7 text-center">
              <p className="m-0 text-xs tracking-[0.3em] text-text-soft">MY MONTH</p>
              <h2 ref={titleRef} tabIndex={-1} className="font-head text-[clamp(24px,6.4vw,30px)] outline-none">
                {t.m}月{t.d}日の、わたし
              </h2>
              <p className="mt-2 font-head text-[15px] tracking-[0.1em] text-text-soft">
                {me.year}年{me.month}月{me.day}日生まれの方
              </p>
            </div>

            <section className="sub-sec">
              <h3 className="sub-title">今日のわたし</h3>
              <div className="paper bio-card">
                <BioHeadCard bio={db} label={`${t.m}月${t.d}日の日バイオリズム数`} unit="日" showSeason={false} />
                {db.summary && <p className="bio-summary">{db.summary}</p>}
              </div>
            </section>

            <div className="teaser">
              <p className="teaser-h">今月と来月の流れ、そして毎日のカレンダー</p>
              <p className="teaser-free">{reading.data?.teaser ?? "…"}</p>
            </div>

            <PaywallArea
              menuId="monthly"
              title="今月のわたし"
              shop={shop}
              reading={reading}
              contents={MONTHLY_CONTENTS}
              page="/monthly"
              recordLabel={`${me.year}年${me.month}月${me.day}日生まれ`}
              recordInput={{ year: String(me.year), month: String(me.month), day: String(me.day) }}
            />

            {/* 運気カレンダー（クリックで日ごとの流れが見られる。元データ：js/premium/monthly-premium.js の calendar。番号は、サーバーから届く鑑定の章の続き）。プレミアム鑑定の一部なので、本文を読める人にだけ出す */}
            {(shop.mode === "free" || reading.data?.sections) && (
              <div className="prem-sections" style={{ marginTop: 18 }}>
                <section className="paper prem-sec">
                  <p className="prem-no">{String(siteConfig.showMonthlyTopics ? 5 : 3).padStart(2, "0")}</p>
                  <h4>運気カレンダー（{t.m}月）</h4>
                  <p>毎日の数字は、日のバイオリズムで出しています。上向きの日は動き出すのに、下向きの日は整えたりためたりするのに向いています。</p>
                  <Calendar year={t.y} month={t.m} bcn={bcn} today={t} />
                </section>
              </div>
            )}

            <p className="mt-4 text-center text-sm text-text-soft">このページは、日付に合わせて毎日・毎月自動で更新されます。</p>
            <p className="mt-2 rounded-2xl bg-pink-soft p-4 text-center text-sm text-text-soft">占いは自己理解・娯楽の参考です。将来の出来事を決めつけるものではありません。</p>
          </div>
        </section>
      )}
    </>
  );
}
