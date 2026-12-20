/**
 * わたしいろ ― 恋愛運/金運の9年表で使う共通部品
 * 元データ：js/premium/pair-common.js
 * （relation/tempoPair/focusPair はアイショウ・フフの相性鑑定専用のためフェーズ1では移植しない）
 */
import { esc } from "@/lib/esc";
import { calcYearBio, cyclePosition } from "@/lib/numerology";
import { getBio } from "@/lib/content";
import type { NumerologyNumber } from "@/types/watashiiro";

export interface BirthLike {
  month: number;
  day: number;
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
