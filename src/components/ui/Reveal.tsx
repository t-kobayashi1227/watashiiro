"use client";

import { createElement, type HTMLAttributes } from "react";
import { useReveal } from "@/lib/useReveal";

type Tag = "div" | "article" | "section" | "li";

/**
 * カードなどの要素に、画面に入ったときのふわっと現れる演出（reveal-card）を付ける汎用ラッパー。
 * 元の要素タグ（article/li/section など）は as で指定し、属性はそのまま渡す。
 */
export function Reveal({
  as = "div",
  className = "",
  children,
  ...rest
}: { as?: Tag } & HTMLAttributes<HTMLElement>) {
  const ref = useReveal<HTMLElement>();
  return createElement(as, { ref, className: `reveal-card ${className}`, ...rest }, children);
}
