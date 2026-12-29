"use client";

import { useState } from "react";

export const inputClass = "mt-1 min-h-[52px] w-full border border-line bg-bg px-3.5 py-2.5 text-base text-text";
export const inputStyle = { borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" };

/** パスワードの入力欄（「表示する」で、入力した内容を確かめられる） */
export function PasswordInput({
  label,
  value,
  onChange,
  autoComplete,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  hint?: string;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="mb-3">
      <label className="block">
        {label}
        {hint && <span className="ml-2 text-sm text-text-soft">{hint}</span>}
        <input
          type={shown ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          required
          className={inputClass}
          style={inputStyle}
        />
      </label>
      <label className="mt-1.5 inline-flex cursor-pointer items-center gap-2 text-sm text-text-soft">
        <input type="checkbox" checked={shown} onChange={(e) => setShown(e.target.checked)} /> パスワードを表示する
      </label>
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="mb-2 text-sm text-[#8e3b3b]" role="alert">
      {message}
    </p>
  );
}
