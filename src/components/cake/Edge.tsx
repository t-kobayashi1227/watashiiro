"use client";

import { useReveal } from "@/lib/useReveal";

/**
 * セクションの左右にはみ出す、手描き装飾（雲・ホイップなど）。
 * 元データ：index.html ほか（.edge / .edge--l / .edge--r）
 */
export function Edge({
  symbolId,
  viewBox,
  side,
  top,
}: {
  symbolId: string;
  viewBox: string;
  side: "l" | "r";
  top: number;
}) {
  const ref = useReveal<HTMLSpanElement>();
  return (
    <span ref={ref} className={`edge edge-reveal edge--${side}`} style={{ top }} aria-hidden="true">
      <svg viewBox={viewBox}>
        <use href={`#${symbolId}`} />
      </svg>
    </span>
  );
}
