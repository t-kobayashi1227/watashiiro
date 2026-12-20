"use client";

/**
 * 総合診断（diagnosis.html）／誕生日だけの診断（birthday.html）フォーム。
 * 元データ：js/page-diagnosis.js
 */
import { useState, type FormEvent } from "react";
import { NamePreview } from "@/components/diagnosis/NamePreview";
import { BirthSelects } from "@/components/diagnosis/BirthSelects";
import { ErrorBox } from "@/components/diagnosis/ErrorBox";
import { ResultSection } from "@/components/diagnosis/ResultSection";
import { calcA, calcB, calcC, normalizeName, parseBirth } from "@/lib/numerology";
import { getFree } from "@/lib/content";
import type { FreeResult, PositionKey } from "@/types/watashiiro";

type Invalid = { surname?: boolean; given?: boolean; date?: boolean; confirm?: boolean };
type Result = { keys: PositionKey[]; items: Partial<Record<PositionKey, FreeResult>>; who: string };

const fieldStyle = (bad?: boolean) => ({
  borderColor: bad ? "#C46B6B" : "rgba(140,122,114,.55)",
  backgroundColor: bad ? "#FFF6F4" : undefined,
  borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px",
});

const inputClass =
  "mt-1 min-h-[52px] w-full border bg-bg px-3.5 py-2.5 text-lg uppercase tracking-[0.08em] text-text placeholder:normal-case placeholder:tracking-[0.03em] placeholder:text-[#A9979F] focus:border-pencil focus:bg-white focus:shadow-[0_0_0_3px_var(--color-berry-milk)] focus:outline-none";

export function DiagnosisForm({ mode }: { mode: "full" | "birthday" }) {
  const [surname, setSurname] = useState("");
  const [given, setGiven] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [invalid, setInvalid] = useState<Invalid>({});
  const [result, setResult] = useState<Result | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    const inv: Invalid = {};
    let normSurname = "";
    let normGiven = "";

    if (mode === "full") {
      try {
        normSurname = normalizeName(surname, "姓");
      } catch (err) {
        errs.push((err as Error).message);
        inv.surname = true;
      }
      try {
        normGiven = normalizeName(given, "名");
      } catch (err) {
        errs.push((err as Error).message);
        inv.given = true;
      }
    }
    try {
      parseBirth(year, month, day);
    } catch (err) {
      errs.push((err as Error).message);
      inv.date = true;
    }
    if (mode === "full" && !confirm) {
      errs.push("ローマ字の表記がパスポートと同じか確認し、チェックを入れてください。");
      inv.confirm = true;
    }

    setInvalid(inv);
    if (errs.length) {
      setErrors(errs);
      setResult(null);
      return;
    }
    setErrors([]);

    const keys: PositionKey[] = mode === "full" ? ["A", "B", "C"] : ["C"];
    const nums: Partial<Record<PositionKey, number>> = { C: calcC(year, month, day) };
    if (mode === "full") {
      nums.A = calcA(normSurname, normGiven);
      nums.B = calcB(normSurname, normGiven);
    }
    const items: Partial<Record<PositionKey, FreeResult>> = {};
    for (const k of keys) {
      const free = getFree(nums[k] as FreeResult["number"]);
      if (free) items[k] = free;
    }
    const who = mode === "full" ? `${normSurname} ${normGiven} さん` : `${year}年${month}月${day}日 生まれの方`;
    setResult({ keys, items, who });
  }

  function handleReset() {
    setSurname("");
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

  return (
    <>
      <section className="px-0 pt-7">
        <div className="mx-auto max-w-[760px] px-5">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="paper px-5 py-6 nav:px-8"
            style={{ borderRadius: "22px 26px 20px 28px / 26px 20px 28px 22px", boxShadow: "2px 3px 0 rgba(235,217,190,.6)" }}
          >
            <ErrorBox messages={errors} />

            {mode === "full" && (
              <fieldset className="mb-5 min-w-0 border-0 p-0">
                <legend className="mb-2 block font-head text-base font-bold">
                  名前（ローマ字）
                  <span
                    className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text"
                    style={{ border: "1px solid rgba(140,122,114,.45)" }}
                  >
                    必須
                  </span>
                </legend>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="surname" className="text-sm">
                      姓
                    </label>
                    <input
                      id="surname"
                      name="surname"
                      type="text"
                      placeholder="例：HORIGUCHI"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      value={surname}
                      onChange={(e) => setSurname(e.target.value)}
                      className={inputClass}
                      style={fieldStyle(invalid.surname)}
                      aria-invalid={invalid.surname}
                    />
                  </div>
                  <div>
                    <label htmlFor="given" className="text-sm">
                      名
                    </label>
                    <input
                      id="given"
                      name="given"
                      type="text"
                      placeholder="例：MIHO"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      value={given}
                      onChange={(e) => setGiven(e.target.value)}
                      className={inputClass}
                      style={fieldStyle(invalid.given)}
                      aria-invalid={invalid.given}
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-sm leading-[1.7] text-text-soft">
                  パスポートと同じヘボン式ローマ字で、英字だけを入力してください（大文字・小文字はどちらでも大丈夫です）。
                </p>
                <details className="mt-2.5 text-[15px]">
                  <summary className="flex min-h-11 cursor-pointer items-center text-accent-strong">ローマ字の書き方のポイント</summary>
                  <ul className="mt-1 list-disc pl-[1.2em] leading-[1.8]">
                    <li>長くのばす音の「O」「U」は書きません（例：おおの → ONO）</li>
                    <li>B・M・P の前の「ん」は M にします（例：なんば → NAMBA）</li>
                    <li>小さい「っ」は次の文字を重ねます（例：べっぷ → BEPPU）。CH の前は T（例：はっちょう → HATCHO）</li>
                    <li>迷ったときは、パスポートの表記に合わせてください。</li>
                  </ul>
                </details>
                <p className="mt-3.5 text-center font-head text-[13px] text-text-soft">この表記で診断します</p>
                <NamePreview surname={surname} given={given} />
              </fieldset>
            )}

            <fieldset className="mb-5 min-w-0 border-0 p-0">
              <legend className="mb-2 block font-head text-base font-bold">
                生年月日
                <span
                  className="ml-2 rounded-full bg-berry-milk px-2.5 py-px text-xs font-normal text-text"
                  style={{ border: "1px solid rgba(140,122,114,.45)" }}
                >
                  必須
                </span>
              </legend>
              <BirthSelects
                year={year}
                month={month}
                day={day}
                invalid={invalid.date}
                onChange={(field, value) => {
                  if (field === "year") setYear(value);
                  else if (field === "month") setMonth(value);
                  else setDay(value);
                }}
              />
            </fieldset>

            {mode === "full" && (
              <div className="mb-5">
                <label
                  className="flex cursor-pointer items-start gap-3 bg-[#FFF7F4] p-3.5 text-[15px] leading-[1.7]"
                  style={{ borderRadius: "16px 20px 15px 21px" }}
                >
                  <input
                    type="checkbox"
                    checked={confirm}
                    onChange={(e) => setConfirm(e.target.checked)}
                    className="mt-0.5 h-6 w-6 flex-none accent-[#C77F7B]"
                    aria-invalid={invalid.confirm}
                  />
                  <span>上のローマ字表記が、パスポート（ヘボン式）の表記と同じであることを確認しました。</span>
                </label>
              </div>
            )}

            <button type="submit" className="btn-cake block min-h-[52px] w-full bg-berry-milk px-7 text-text">
              診断する
            </button>
            <p className="mt-4 text-center text-sm text-text-soft">入力内容はこの画面の中だけで計算し、保存・送信しません。</p>
          </form>
        </div>
      </section>

      {result && <ResultSection mode={mode} keys={result.keys} items={result.items} who={result.who} onReset={handleReset} />}
    </>
  );
}
