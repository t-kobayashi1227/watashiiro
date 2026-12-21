/**
 * わたしいろ ― ふたりの鑑定・恋愛運/金運の表で使う共通部品
 * 元データ：js/premium/pair-common.js
 */
import "server-only";
import { esc } from "@/lib/esc";
import { calcYearBio, cyclePosition } from "@/lib/numerology";
import { getPaidBio as getBio } from "@/lib/premium/paid-bio";
import type { CompatInterp } from "@/data/compat-profiles";
import type { FreeResult, NumerologyNumber } from "@/types/watashiiro";

export interface BirthLike {
  month: number;
  day: number;
}

/** 2つの数字の関係（事実）
 *  same   … 同じ数字
 *  color  … 同じ色（色の表で 1と11、2と22 は同じ感情・思考パターン）
 *  master … 11は1と2、22は4と2の性質をあわせ持つ（数字の意味より）
 *  diff   … それ以外
 */
export function relation(a: FreeResult, b: FreeResult): "same" | "color" | "master" | "diff" {
  if (a.number === b.number) return "same";
  if (a.color === b.color) return "color";
  const m: Partial<Record<NumerologyNumber, NumerologyNumber[]>> = { 11: [1, 2], 22: [4, 2] };
  if ((m[a.number] && m[a.number]!.includes(b.number)) || (m[b.number] && m[b.number]!.includes(a.number))) return "master";
  return "diff";
}

export function masterFact(a: FreeResult, b: FreeResult): string {
  const big = a.number === 11 || a.number === 22 ? a : b;
  const small = big === a ? b : a;
  return `${big.number}は${big.number === 11 ? "1と2" : "4と2"}の性質をあわせ持つ特別な数字なので、${big.number}と${small.number}には共通する性質があります。`;
}

/** 「わたしいろ独自の解釈」の文章に印をつける（画面ではふつうに表示。運営者デモで印を表示して確認できる） */
export function ip(text: string): string {
  return `<span class="ip">${text}</span>`;
}

export const FOCUS: Record<CompatInterp["focus"], string> = {
  goal: "目標や夢",
  people: "人とのつながり",
  fun: "楽しさや新しさ",
  stable: "安定した毎日",
  inner: "心の内側の世界",
};

/** ペースの組み合わせ（独自解釈） */
export function tempoPair(me: CompatInterp, partner: CompatInterp): string {
  const a = me.tempo;
  const b = partner.tempo;
  if (a === b) {
    return ip(
      a === "fast"
        ? "ふたりとも行動がすばやく、勢いのある関係になりやすいでしょう。思いつきで決めすぎないようにだけ気をつけて。"
        : a === "steady"
          ? "ふたりともじっくり進むタイプ。落ち着いた、ぶれにくい関係を築きやすいでしょう。"
          : "ふたりともマイペース。お互いの時間を大切にできる、心地よい距離感をつくりやすいでしょう。",
    );
  }
  if (a === "mypace" || b === "mypace") {
    const who = a === "mypace" ? "あなた" : "お相手";
    return ip(`${who}はマイペース派。ペースを無理に合わせず、それぞれの時間を大切にすると長続きします。`);
  }
  const fast = a === "fast" ? "あなた" : "お相手";
  const slow = a === "fast" ? "お相手" : "あなた";
  return ip(`${fast}はすばやく、${slow}はじっくり。テンポのちがいを知っておくと、急かしたり待たせたりのすれ違いを防げます。`);
}

/** 大切にする方向の組み合わせ（独自解釈） */
export function focusPair(me: CompatInterp, partner: CompatInterp): string {
  if (me.focus === partner.focus) return ip("大切にしたいものの方向が近く、同じゴールを目指しやすいふたりです。");
  return ip(`あなたは${FOCUS[me.focus]}、お相手は${FOCUS[partner.focus]}に目が向きやすいふたり。おたがいの視野を広げ合える組み合わせです。`);
}

export interface PremiumDeps {
  esc: typeof esc;
}

/** 9年間の恋愛運・金運（バイオリズムの文章から。事実） */
export function loveMoneyTable(birth: BirthLike, startYear: number, note?: string): string {
  const rows: string[] = [];
  for (let y = startYear; y < startYear + 9; y++) {
    const n = calcYearBio(y, birth.month, birth.day);
    const b = getBio(n as NumerologyNumber)!;
    const up = b.flow.indexOf("上昇") === 0 ? "↗" : b.flow.indexOf("中庸") === 0 ? "→" : "↘";
    const mark = n === 11 || n === 22 ? `${n}（${cyclePosition(n)}の年）` : String(n);
    rows.push(
      `<li><p class="lm-y"><b>${y}年</b>${mark}「${esc(b.keyword)}」<span class="lm-flow" aria-label="${esc(b.flow)}">${up}</span></p>` +
        `<p class="lm-row"><span class="lm-tag lm-tag--love">恋愛・結婚</span>${esc(b.loveShort)}</p>` +
        `<p class="lm-row"><span class="lm-tag lm-tag--money">お金・仕事</span>${esc(b.moneyShort)}</p></li>`,
    );
  }
  return `<ol class="lm">${rows.join("")}</ol>` + (note ? `<p class="note-soft">${esc(note)}</p>` : "");
}
