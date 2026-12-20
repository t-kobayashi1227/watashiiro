"use client";

/**
 * 9年の流れ（グラフ）。年ボタンをタップすると、その年の説明が見られる。
 * 元データ：js/page-fortune.js（cycleChart / showCycleDetail）
 */
import { useEffect, useRef, useState } from "react";
import { cyclePoints, cycleSvg, CYCLE_COL } from "@/lib/cycle-chart";
import { BioHeadCard, MasterNote } from "@/components/fortune/BioHeadCard";

export function CycleChart({ birth, startYear }: { birth: { month: number; day: number }; startYear: number }) {
  const pts = cyclePoints(birth, startYear);
  const [selected, setSelected] = useState(4);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sc = scrollRef.current;
    if (sc) sc.scrollLeft = Math.max(0, CYCLE_COL * 4.5 - sc.clientWidth / 2);
  }, []);

  const svgHtml = cycleSvg(pts, startYear);
  const current = pts[selected];

  return (
    <>
      <ul className="cy-legend" aria-label="グラフの見方">
        <li>
          <span className="sw sw--up"></span>上昇・躍動
        </li>
        <li>
          <span className="sw sw--mid"></span>中庸
        </li>
        <li>
          <span className="sw sw--down"></span>下降・停滞
        </li>
      </ul>
      <div className="cycle-scroll" ref={scrollRef} tabIndex={0} role="group" aria-label="9年の流れのグラフ。年を選ぶと説明が表示されます">
        <div className="cycle-inner" style={{ width: CYCLE_COL * 9 }}>
          <div dangerouslySetInnerHTML={{ __html: svgHtml }} />
          <div className="cy-labels">
            {pts.map((p, i) => (
              <button
                key={p.year}
                type="button"
                className="cy-btn"
                aria-pressed={i === selected}
                aria-current={p.year === startYear}
                aria-label={`${p.year}年：${p.n}「${p.b.keyword}」${p.b.flow}`}
                onClick={() => setSelected(i)}
              >
                <span className="cy-y">{p.year}</span>
                <span className="cy-k">{p.b.keyword}</span>
                {(p.n === 11 || p.n === 22) && <span className="cy-m">{p.n === 11 ? 2 : 4}の年</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="paper bio-card cycle-detail" aria-live="polite">
        <BioHeadCard bio={current.b} label={`${current.year}年`} />
        {current.b.summary && <p style={{ margin: "12px 0 0" }}>{current.b.summary}</p>}
        <MasterNote n={current.n} />
      </div>
      <p className="cy-hint">左右にスクロールできます・年をタップすると説明が見られます</p>
    </>
  );
}
