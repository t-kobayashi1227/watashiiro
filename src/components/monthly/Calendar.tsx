"use client";

/**
 * 運気カレンダー。日付をタップすると、その日の流れが下に表示される。
 * 元データ：js/premium/monthly-premium.js（calendar）／js/page-monthly.js（カレンダーのクリック処理）
 */
import { useState, type MouseEvent } from "react";
import { calendar } from "@/lib/premium/monthly-premium";
import { getBio } from "@/lib/content";
import type { NumerologyNumber } from "@/types/watashiiro";
import type { TodayObj } from "@/lib/premium/monthly-premium";

export function Calendar({ year, month, bcn, today }: { year: number; month: number; bcn: NumerologyNumber; today: TodayObj | null }) {
  const [selected, setSelected] = useState<{ m: number; d: number; n: number } | null>(null);
  const html = calendar(year, month, bcn, today);

  function handleClick(e: MouseEvent<HTMLDivElement>) {
    const btn = (e.target as HTMLElement).closest(".cal-day") as HTMLButtonElement | null;
    if (!btn) return;
    setSelected({ m: Number(btn.dataset.m), d: Number(btn.dataset.d), n: Number(btn.dataset.n) });
  }

  const detailBio = selected ? getBio(selected.n as NumerologyNumber) : null;

  return (
    <div onClick={handleClick}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <div className="cal-detail" aria-live="polite">
        {detailBio && selected ? (
          <p className="cal-dh">
            <span className="bio-drop" style={{ backgroundColor: detailBio.hex }}>
              {detailBio.number}
            </span>
            <b>
              {selected.m}月{selected.d}日　「{detailBio.keyword}」の日
            </b>
          </p>
        ) : (
          <p className="note-soft">日付をタップすると、その日の流れが見られます。</p>
        )}
        {detailBio && <p>{detailBio.catch ?? ""}</p>}
      </div>
    </div>
  );
}
