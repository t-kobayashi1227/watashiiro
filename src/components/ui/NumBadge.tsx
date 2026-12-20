"use client";

import { useEffect, useRef } from "react";
import { textColorFor } from "@/lib/color-contrast";

const SIZE: Record<"sm" | "md" | "lg", string> = {
  sm: "h-[38px] w-[38px] text-[17px]",
  md: "h-16 w-16 text-[28px]",
  lg: "h-[76px] w-[76px] text-[32px]",
};

export function NumBadge({ number, hex, size = "md" }: { number: number; hex: string; size?: "sm" | "md" | "lg" }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    // いったん見た目だけ瞬時に隠してから、トランジションを有効化して出現に備える
    el.classList.add("no-transition", "is-hidden");
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("no-transition")));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.remove("is-hidden");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <span
      ref={ref}
      className={`num-badge-blob reveal-pop inline-grid flex-none place-items-center font-head font-bold ${SIZE[size]}`}
      style={{ backgroundColor: hex, color: textColorFor(hex) }}
    >
      {number}
    </span>
  );
}

export function ColorName({ color, hex }: { color: string; hex: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-head text-xl font-bold tracking-[0.1em]">
      <span className="inline-block h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: hex }} />
      {color}
    </span>
  );
}

export function DraftBadge({ isDraft }: { isDraft: boolean }) {
  if (!isDraft) return null;
  return (
    <span
      className="mt-1.5 inline-block rounded-full border border-[#C9A9B6] bg-white px-2.5 py-px text-xs tracking-[0.08em] text-text-soft"
      title="教材との照合前の内容です"
    >
      確認中
    </span>
  );
}
