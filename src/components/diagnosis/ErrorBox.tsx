"use client";

import { useEffect, useRef } from "react";

/**
 * エラー表示。
 * 元データ：js/ui.js（showErrors）
 */
export function ErrorBox({ messages }: { messages: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length) ref.current?.focus();
  }, [messages]);

  if (!messages.length) return null;

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className="mb-5 rounded-xl border border-[#C46B6B] bg-[#FFF6F4] p-3.5 px-4 text-[#8E3B3B]"
      style={{ borderRadius: "16px 20px 15px 21px" }}
    >
      <p className="m-0 mb-1 font-bold">入力内容をご確認ください</p>
      <ul className="m-0 pl-[1.2em]">
        {messages.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
    </div>
  );
}
