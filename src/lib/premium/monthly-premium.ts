/**
 * わたしいろ ― プレミアム「今月のわたし」の鑑定文を組み立てる部品
 * 元データ：js/premium/monthly-premium.js
 * ・計算は教材の「月のバイオリズム」「日のバイオリズム」だけ
 * ・「恋愛・結婚」「お金・仕事」の文章を月の運勢に使うのは、わたしいろ独自の解釈。
 *   運営者が確認するまで（showTopics）一般には出さない。
 */
import "server-only";
import { esc } from "@/lib/esc";
import { calcC, calcMonthBio } from "@/lib/numerology";
import { getPaidBio as getBio } from "@/lib/premium/paid-bio";
import type { NumerologyNumber } from "@/types/watashiiro";
import type { TodayObj } from "@/lib/monthly-calendar";
import type { PremiumResult } from "@/lib/premium/reading-types";

function ip(s: string): string {
  return `<span class="ip">${s}</span>`;
}
function flowMark(flow: string): string {
  return flow.indexOf("上昇") === 0 ? "↗" : flow.indexOf("中庸") === 0 ? "→" : "↘";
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
