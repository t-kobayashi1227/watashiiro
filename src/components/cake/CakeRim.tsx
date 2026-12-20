"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { buildParade, buildRim } from "@/lib/cake-rim";

function hop(e: MouseEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  img.classList.remove("hop");
  void img.offsetWidth; // 続けて押しても、最初から跳ね直す
  img.classList.add("hop");
}

/**
 * ケーキのふち（斜めのホイップ・ろうそく）。画面幅に合わせて描き直す。
 * parade を付けると、クリームの上に動物たちがならぶ（トップページ用）。
 * 元データ：js/cake.js（drawRim）
 */
export function CakeRim({ small = false, parade = false }: { small?: boolean; parade?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { w, h } = size;
  const ready = w > 0 && h > 0;
  const rim = useMemo(() => (ready ? buildRim(w, h) : null), [ready, w, h]);
  const animals = useMemo(() => (ready && parade ? buildParade(w, h) : []), [ready, parade, w, h]);

  return (
    <div ref={ref} className={`cake-rim ${small ? "cake-rim--small" : ""}`} aria-hidden="true">
      {rim && (
        <svg viewBox={`0 0 ${w} ${h}`} focusable="false">
          <defs>
            <linearGradient id="rim-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F3ECE6" />
              <stop offset="1" stopColor="#F8F3EE" />
            </linearGradient>
            <linearGradient id="rim-shade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#EFE6DD" stopOpacity={0.45} />
              <stop offset="1" stopColor="#EFE6DD" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={rim.sky} fill="url(#rim-sky)" />
          {rim.strokes.map((s, i) => (
            <path
              key={i}
              d={s.d}
              stroke={s.light ? "#FFFFFF" : "#E9DFD6"}
              strokeWidth={s.width}
              strokeLinecap="round"
              fill="none"
              opacity={s.light ? 0.6 : 0.35}
            />
          ))}
          <path d={rim.shade} fill="url(#rim-shade)" />
          {rim.candles.map((c, i) => (
            <use key={i} href="#candle" x={c.x} y={c.y} width={c.w} height={c.h} />
          ))}
          <g filter="url(#pencil)" fill="none" stroke="#8C7A72" strokeLinecap="round">
            <path d={rim.line} strokeWidth={1.1} />
            <path d={rim.line} strokeWidth={0.8} opacity={0.35} transform="translate(0 2.5)" />
          </g>
          {rim.rosettes.map((c, i) => (
            <use key={i} href="#rosette" x={c.x} y={c.y} width={c.w} height={c.h} />
          ))}
        </svg>
      )}
      {animals.length > 0 && (
        <div className="chara-parade">
          {animals.map((a, i) => (
            <Image
              key={a.id}
              src={`/img/chara/${a.id}.webp`}
              alt=""
              width={120}
              height={100}
              loading="eager"
              draggable={false}
              onClick={hop}
              style={{ left: a.left, top: a.top, width: a.width, animationDelay: `${i * 70}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
