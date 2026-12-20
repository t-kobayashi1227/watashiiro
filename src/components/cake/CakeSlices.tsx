"use client";

import { useEffect, useRef, useState } from "react";
import { buildSlices } from "@/lib/cake-rim";

const HEIGHT = 78;

/**
 * スポンジからクリームへ戻る境目の、いちごの断面の列。
 * 元データ：js/cake.js（drawSlices）
 */
export function CakeSlices() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const next = el.clientWidth;
      setW((prev) => (prev === next ? prev : next));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const slices = w > 0 ? buildSlices(w, HEIGHT) : null;

  return (
    <div ref={ref} className="slices" aria-hidden="true">
      {slices && (
        <svg viewBox={`0 0 ${w} ${HEIGHT}`} width={w} height={HEIGHT} focusable="false">
          <path d={slices.line} stroke="#8C7A72" strokeWidth={1} fill="none" filter="url(#pencil)" opacity={0.8} />
          {slices.items.map((it, i) => (
            <use
              key={i}
              href="#slice"
              x={it.x}
              y={it.y}
              width={it.w}
              height={it.h}
              transform={`rotate(${it.rot} ${it.rotCx} ${it.rotCy})`}
            />
          ))}
        </svg>
      )}
    </div>
  );
}
