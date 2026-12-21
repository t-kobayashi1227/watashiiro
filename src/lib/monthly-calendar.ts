/**
 * わたしいろ ― 運気カレンダー（「今月のわたし」ページ）
 * 元データ：js/premium/monthly-premium.js（calendar）
 * 無料で読める項目（日の数字・キーワード・流れ）だけを使うので、ブラウザ側で組み立てる。
 */
import { calcDayBio } from "@/lib/numerology";
import { getBio } from "@/lib/content";
import type { NumerologyNumber } from "@/types/watashiiro";

export interface TodayObj {
  y: number;
  m: number;
  d: number;
}

function flowMark(flow: string): string {
  return flow.indexOf("上昇") === 0 ? "↗" : flow.indexOf("中庸") === 0 ? "→" : "↘";
}
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

export function calendar(y: number, m: number, bcn: NumerologyNumber, today: TodayObj | null): string {
  const first = new Date(y, m - 1, 1).getDay();
  const last = new Date(y, m, 0).getDate();
  let h =
    `<div class="cal" data-ym="${y}-${m}"><div class="cal-week">${WEEK.map((w, i) => `<span class="${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${w}</span>`).join("")}</div><div class="cal-grid">`;
  for (let i = 0; i < first; i++) h += '<span class="cal-empty" aria-hidden="true"></span>';
  for (let d = 1; d <= last; d++) {
    const n = calcDayBio(y, m, d, bcn);
    const b = getBio(n as NumerologyNumber)!;
    const isToday = !!today && today.y === y && today.m === m && today.d === d;
    h +=
      `<button type="button" class="cal-day${isToday ? " is-today" : ""}" data-y="${y}" data-m="${m}" data-d="${d}" data-n="${n}"` +
      ` aria-label="${m}月${d}日　日の数字${n}「${b.keyword}」${isToday ? "（今日）" : ""}">` +
      `<span class="cal-d">${d}</span><span class="cal-n" style="background:${b.hex}">${n}</span><span class="cal-f" aria-hidden="true">${flowMark(b.flow)}</span></button>`;
  }
  h += '</div><p class="cal-legend"><span>↗ 上昇・躍動</span><span>→ 中庸</span><span>↘ 下降・停滞（ためる時期）</span></p></div>';
  return h;
}
