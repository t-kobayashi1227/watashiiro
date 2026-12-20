"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Ornament } from "@/components/layout/Ornament";

const FLOWER_COLORS = ["#F2B8B3", "#F6CFC9", "#E9908D", "#F3DFB0", "#FFFFFF", "#D9C7E6"];
const HEART_COLORS = ["#E9908D", "#F2B8B3", "#F6CFC9", "#E7A2B4"];
/** タップするたびに、いちごが少しずつ大きくなる（3回まで） */
const GROW = [1, 1.2, 1.4, 1.65];
const PETALS = 14;
const BURST_MS = 1800;

interface Burst {
  id: number;
  x: number;
  y: number;
  petals: { heart: boolean; style: CSSProperties }[];
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

function makePetals(cx: number, cy: number, level: number): Burst["petals"] {
  return Array.from({ length: PETALS }, (_, i) => {
    const angle = (Math.PI * 2 * i) / PETALS + (Math.random() - 0.5) * 0.5;
    const dist = (90 + Math.random() * 80) * (1 + level * 0.2);
    // 画面の外に飛び出さないように、画面の端でとめる
    const dx = clamp(Math.cos(angle) * dist, 18 - cx, window.innerWidth - 18 - cx);
    const dy = clamp(Math.sin(angle) * dist, 18 - cy, window.innerHeight - 18 - cy);
    const heart = i % 2 === 1;
    return {
      heart,
      style: {
        "--dx": `${dx.toFixed(0)}px`,
        "--dy": `${dy.toFixed(0)}px`,
        "--rot": `${(Math.random() * 180 - 90).toFixed(0)}deg`,
        "--s": (0.8 + Math.random() * 0.8).toFixed(2),
        color: heart ? HEART_COLORS[i % HEART_COLORS.length] : FLOWER_COLORS[i % FLOWER_COLORS.length],
        animationDelay: `${(Math.random() * 0.12).toFixed(2)}s`,
      } as CSSProperties,
    };
  });
}

function Heart() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M20 34 C12 28 5 22 5 14.5 C5 9.5 9 6 13.5 6 C16.5 6 18.8 7.8 20 10.2 C21.2 7.8 23.5 6 26.5 6 C31 6 35 9.5 35 14.5 C35 22 28 28 20 34 Z"
        fill="currentColor"
        stroke="#8C7A72"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <path d="M11 13 C11.5 10.8 13 9.6 15 9.4" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />
    </svg>
  );
}

/**
 * スクロールに合わせて、ころころ回りながら落ちるいちご。
 * タップすると、まわりに花とハートが広がる。
 * 元データ：js/cake.js（setupBerry）
 */
export function FallingBerry() {
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef(new Set<number>());
  const nextId = useRef(0);
  const [level, setLevel] = useState(0);
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    const berry = ref.current;
    if (!berry) return;
    let frame = 0;

    function place() {
      frame = 0;
      if (!berry) return;
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const p = clamp(window.scrollY / max, 0, 1);
      const top = Math.min(150, vh * 0.2);
      if (prefersReducedMotion()) {
        berry.style.transform = `translate(0, ${top}px)`;
        berry.classList.remove("landed");
        return;
      }
      const bottom = vh - berry.offsetHeight - 18;
      // 少しだけ加速しながら落ちる
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const y = top + (bottom - top) * (0.35 * p + 0.65 * eased);
      const sway = Math.sin(p * Math.PI * 6) * 6;
      // 着地したら、ぽてっと少しつぶれる
      const squash = p > 0.985 ? 1 - (p - 0.985) * 6 : 1;
      berry.style.transform = `translate(${sway.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg) scale(${(2 - squash).toFixed(3)}, ${squash.toFixed(3)})`;
      berry.classList.toggle("landed", p > 0.985);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(place);
    }

    place();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  function burst() {
    const berry = ref.current;
    if (!berry || prefersReducedMotion()) return;
    const next = Math.min(level + 1, GROW.length - 1);
    setLevel(next);

    const rect = berry.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const id = nextId.current++;
    setBursts((list) => [...list, { id, x, y, petals: makePetals(x, y, next) }]);
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      setBursts((list) => list.filter((b) => b.id !== id));
    }, BURST_MS);
    timers.current.add(timer);

    berry.classList.remove("boing");
    void berry.offsetWidth; // 続けて押しても、最初から弾み直す
    berry.classList.add("boing");
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      burst();
    }
  }

  return (
    <>
      <div
        ref={ref}
        className="falling-berry"
        role="button"
        tabIndex={0}
        aria-label="いちご（タップすると花とハートが広がります）"
        style={{ "--grow": GROW[level] } as CSSProperties}
        onClick={burst}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 60 66" aria-hidden="true">
          <use href="#berry" />
        </svg>
        <span className="bloom">
          <Ornament type="flower" />
        </span>
      </div>
      {bursts.map((b) => (
        <div key={b.id} className="flower-burst" style={{ left: b.x, top: b.y }} aria-hidden="true">
          {b.petals.map((p, i) => (
            <span key={i} style={p.style}>
              {p.heart ? <Heart /> : <Ornament type="flower" />}
            </span>
          ))}
        </div>
      ))}
    </>
  );
}
