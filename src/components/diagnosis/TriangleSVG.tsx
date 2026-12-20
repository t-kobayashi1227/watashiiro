import { textColorFor } from "@/lib/color-contrast";
import { POSITIONS } from "@/lib/content";
import type { FreeResult, PositionKey } from "@/types/watashiiro";

/**
 * 三角形（上段A・中段B・下段C）。色が同じでも数字と記号で区別できるようにする。
 * 元データ：js/ui.js（triangleSVG）。全ページがcakeテーマのため「手描き版」のみを実装する。
 */
const BANDS: Record<PositionKey, { pts: string; tx: number; ty: number; size: number }> = {
  A: { pts: "150,14 104,92 196,92", tx: 150, ty: 70, size: 30 },
  B: { pts: "102,96 198,96 244,174 56,174", tx: 150, ty: 146, size: 34 },
  C: { pts: "54,178 246,178 292,256 8,256", tx: 150, ty: 228, size: 36 },
};

export function TriangleSVG({ items }: { items: Partial<Record<PositionKey, FreeResult>> }) {
  const keys: PositionKey[] = ["A", "B", "C"];
  const labels = keys
    .filter((k) => items[k])
    .map((k) => {
      const it = items[k]!;
      const P = POSITIONS[k];
      return `${P.short}（${P.name}）は ${it.number}・${it.color}`;
    });

  return (
    <svg className="mx-auto block w-full max-w-[300px] overflow-visible" viewBox="-0 -36 300 312" role="img" aria-label={`わたしいろの三角形：${labels.join("、")}`}>
      <ellipse cx="150" cy="262" rx="150" ry="7" fill="var(--color-cream-shade)" />
      {keys.map((k) => {
        const b = BANDS[k];
        const it = items[k];
        if (!it) {
          return (
            <polygon
              key={k}
              points={b.pts}
              fill="var(--color-bg)"
              stroke="#B8A79F"
              strokeWidth={1}
              strokeDasharray="3 4"
            />
          );
        }
        const fg = textColorFor(it.hex);
        return (
          <g key={k}>
            <polygon points={b.pts} fill={it.hex} opacity={0.9} filter="url(#wc)" />
            <polygon points={b.pts} fill="none" stroke="#8C7A72" strokeWidth={1.1} strokeLinejoin="round" filter="url(#pencil)" />
            <text x={b.tx} y={b.ty - b.size + 4} textAnchor="middle" fontSize={11} letterSpacing={1} fill={fg} opacity={0.9}>
              {k}
            </text>
            <text x={b.tx} y={b.ty} textAnchor="middle" fontSize={b.size} fontWeight={700} fill={fg} className="font-head">
              {it.number}
            </text>
          </g>
        );
      })}
      <path
        d="M2 264 C80 272 220 272 298 264"
        stroke="#8C7A72"
        strokeWidth={1}
        fill="none"
        strokeLinecap="round"
        filter="url(#pencil)"
        opacity={0.7}
      />
      <use href="#berry" x="130" y="-32" width="40" height="44" />
    </svg>
  );
}
