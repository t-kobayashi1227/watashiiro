/**
 * 9年の流れのグラフ（高さは上昇・躍動／中庸・ニュートラル／下降・停滞の3段階のみを表す）
 * 元データ：js/page-fortune.js（cycleChart）
 */
import { esc } from "@/lib/esc";
import { calcYearBio, cyclePosition } from "@/lib/numerology";
import { getBio } from "@/lib/content";
import type { BioResult, NumerologyNumber } from "@/types/watashiiro";

export interface CyclePoint {
  year: number;
  n: number;
  b: BioResult;
  x: number;
  y: number;
}

const COL = 72;
const CH = 214;
const LV = { up: 62, mid: 112, down: 162 };

function levelOf(b: BioResult): number {
  return b.flow.indexOf("上昇") === 0 ? LV.up : b.flow.indexOf("中庸") === 0 ? LV.mid : LV.down;
}

export function cyclePoints(me: { month: number; day: number }, Y: number): CyclePoint[] {
  const pts: CyclePoint[] = [];
  for (let i = 0; i < 9; i++) {
    const y = Y - 4 + i;
    const n = calcYearBio(y, me.month, me.day);
    const b = getBio(n as NumerologyNumber)!;
    pts.push({ year: y, n, b, x: COL * i + COL / 2, y: levelOf(b) });
  }
  return pts;
}

export function cycleSvg(pts: CyclePoint[], currentYear: number): string {
  const W = COL * 9;
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    d +=
      ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ` +
      `${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x} ${p2.y}`;
  }
  let svg =
    `<svg class="cycle-svg" viewBox="0 0 ${W} ${CH}" width="${W}" height="${CH}" aria-hidden="true">` +
    `<rect x="0" y="36" width="${W}" height="52" fill="#FBEDEA" opacity=".7"/>` +
    `<rect x="0" y="88" width="${W}" height="48" fill="#FFF8F0"/>` +
    `<rect x="0" y="136" width="${W}" height="52" fill="#F3E6D2" opacity=".75"/>` +
    `<path d="${d}" fill="none" stroke="#D98C88" stroke-width="2.2" stroke-linecap="round" filter="url(#pencil)"/>` +
    `<path d="${d}" fill="none" stroke="#D98C88" stroke-width="1" opacity=".35" transform="translate(0 3)"/>`;
  for (const p of pts) {
    const now = p.year === currentYear;
    const r = now ? 22 : 17;
    if (now) {
      svg +=
        `<circle cx="${p.x}" cy="${p.y}" r="${r + 6}" fill="none" stroke="#C77F7B" stroke-width="1.2" stroke-dasharray="3 4"/>` +
        `<use href="#berry" x="${p.x - 13}" y="${p.y - r - 36}" width="26" height="29"/>`;
    } else if (p.n === 8) {
      svg += `<path transform="translate(${p.x - 7} ${p.y - r - 18}) scale(.58)" d="M12 1.5c.6 4.9 2.6 8.3 10.5 10.5-7.9 2.2-9.9 5.6-10.5 10.5-.6-4.9-2.6-8.3-10.5-10.5C9.4 9.8 11.4 6.4 12 1.5z" fill="#E3BC6A"/>`;
    }
    svg +=
      `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${p.b.hex}"/>` +
      `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="none" stroke="#8C7A72" stroke-width="1" filter="url(#pencil)"/>` +
      `<circle cx="${p.x - r * 0.35}" cy="${p.y - r * 0.4}" r="${r * 0.32}" fill="#FFF" opacity=".45"/>` +
      `<text x="${p.x}" y="${p.y + (now ? 7 : 6)}" text-anchor="middle" font-size="${now ? 19 : 16}" font-weight="600" fill="#4F4440" font-family="Klee One, serif">${p.n}</text>`;
  }
  svg += "</svg>";
  return svg;
}

export function cycleLabelsHtml(pts: CyclePoint[], currentYear: number): string {
  return pts
    .map(
      (p, i) =>
        `<button type="button" class="cy-btn" data-i="${i}" aria-pressed="${p.year === currentYear}" aria-label="${p.year}年：${p.n}「${esc(p.b.keyword)}」${esc(p.b.flow)}">` +
        `<span class="cy-y">${p.year}</span><span class="cy-k">${esc(p.b.keyword)}</span>` +
        (p.n === 11 || p.n === 22 ? `<span class="cy-m">${cyclePosition(p.n)}の年</span>` : "") +
        "</button>",
    )
    .join("");
}

export const CYCLE_COL = COL;
