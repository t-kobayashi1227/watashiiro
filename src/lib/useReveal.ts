"use client";

import { useEffect, useRef } from "react";

/**
 * 要素が画面に入ったときにふわっと現れる演出を付けるフック。
 * 元データ：js/anim.js（.rv / .in）
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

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

  return ref;
}
