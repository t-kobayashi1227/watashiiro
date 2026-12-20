"use client";

import { useEffect, useRef, useState } from "react";
import { buildDrip } from "@/lib/cake-rim";

const HEIGHT = 48;

/**
 * クリームとスポンジの境目の「たれ」。画面幅に合わせて描き直す。
 * 元データ：js/cake.js（drawDrip）
 */
export function DripEdge({ seed }: { seed: number }) {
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

  const drip = w > 0 ? buildDrip(w, HEIGHT, seed) : null;

  return (
    <div ref={ref} className="drip" aria-hidden="true">
      {drip && (
        <svg viewBox={`0 0 ${w} ${HEIGHT}`} width={w} height={HEIGHT} focusable="false">
          <path d={drip.d} fill="#F4EEE8" transform="translate(1.5 2.5)" opacity={0.7} />
          <path d={drip.d} fill="#FFFEFB" />
          <path d={drip.d} fill="none" stroke="#8C7A72" strokeWidth={1} strokeLinejoin="round" filter="url(#pencil)" />
        </svg>
      )}
    </div>
  );
}
