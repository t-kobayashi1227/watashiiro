/**
 * わたしいろ ― プレミアム「今月のわたし」の鑑定文を組み立てる部品
 * 元データ：js/premium/monthly-premium.js
 * ・計算は教材の「月のバイオリズム」「日のバイオリズム」だけ
 * ・「恋愛・結婚」「お金・仕事」の文章を月の運勢に使うのは、わたしいろ独自の解釈。
 *   運営者が確認するまで（showTopics）一般には出さない。
 */
import { esc } from "@/lib/esc";
import { calcC, calcMonthBio, calcDayBio } from "@/lib/numerology";
import { getBio } from "@/lib/content";
import type { NumerologyNumber } from "@/types/watashiiro";
import type { PremiumResult } from "@/lib/premium/biorhythm-premium";

function ip(s: string): string {
  return `<span class="ip">${s}</span>`;
}
function flowMark(flow: string): string {
  return flow.indexOf("上昇") === 0 ? "↗" : flow.indexOf("中庸") === 0 ? "→" : "↘";
}
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

export interface TodayObj {
  y: number;
  m: number;
  d: number;
}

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

export interface MonthlyPremiumInput {
  birth: { year: number; month: number; day: number };
  today: TodayObj;
  showTopics: boolean;
}

export function build(input: MonthlyPremiumInput): PremiumResult & { monthNo: number; nextNo: number; bcn: NumerologyNumber; today: TodayObj } {
  const b = input.birth;
  const t = input.today;
  const bcn = calcC(b.year, b.month, b.day) as NumerologyNumber;
  const mNo = calcMonthBio(t.y, t.m, bcn) as NumerologyNumber;
  const mb = getBio(mNo)!;
  const ny = t.m === 12 ? t.y + 1 : t.y;
  const nm = t.m === 12 ? 1 : t.m + 1;
  const nNo = calcMonthBio(ny, nm, bcn) as NumerologyNumber;
  const nb = getBio(nNo)!;

  const sections: { no: number; title: string; html: string }[] = [];
  let no = 0;
  function add(title: string, html: string) {
    sections.push({ no: ++no, title, html });
  }
  function head(bb: { hex: string; number: number; keyword: string; flow: string; season: string }, label: string): string {
    return (
      `<p class="mo-head"><span class="bio-drop" style="background-color:${bb.hex}">${bb.number}</span>` +
      `<span><small>${esc(label)}</small><b>「${esc(bb.keyword)}」の月</b><small>${flowMark(bb.flow)} ${esc(bb.flow)}・${esc(bb.season)}</small></span></p>`
    );
  }

  add(`今月のわたし（${t.m}月）`, head(mb, `${t.y}年${t.m}月の月バイオリズム数`) + (mb.catch ? `<p class="mo-catch">${esc(mb.catch)}</p>` : "") + `<p>${esc(mb.summary || "")}</p>`);

  if (input.showTopics) {
    add("今月の恋愛運", `<p>${ip(esc(mb.love || ""))}</p>` + `<p class="note-soft">「${esc(mb.keyword)}」の流れの恋愛・結婚の運勢を、今月にあてはめて読んでいます。</p>`);
    add("今月の仕事運・金運", `<p>${ip(esc(mb.work || ""))}</p>` + '<p class="note-soft">仕事とお金は、ひとつの流れとして読み解いています。</p>');
  }

  add(`来月の運勢（${nm}月）`, head(nb, `${ny}年${nm}月の月バイオリズム数`) + (nb.catch ? `<p class="mo-catch">${esc(nb.catch)}</p>` : "") + `<p>${esc(nb.summary || "")}</p>`);

  return {
    monthNo: mNo,
    nextNo: nNo,
    bcn,
    today: t,
    sections,
    teaser: `${t.m}月のあなたは「${mb.keyword}」の月。来月は「${nb.keyword}」の月へ。`,
  };
}
