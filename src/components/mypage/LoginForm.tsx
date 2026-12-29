"use client";

/**
 * 「ログイン」「新規登録」「パスワードを忘れた方」の入力フォーム（メールアドレス＋パスワード）。
 */
import { useEffect, useState, type FormEvent } from "react";
import { useAccount } from "@/lib/member/useMemberStore";
import { PASSWORD_MIN } from "@/lib/member/password-auth";
import { FormError, inputClass, inputStyle, PasswordInput } from "./PasswordInput";

type Mode = "login" | "signup" | "forgot";

const TEXT: Record<Mode, { lead: string; button: string }> = {
  login: { lead: "登録したメールアドレスとパスワードを入れてください。", button: "ログインする" },
  signup: {
    lead: "会員登録（無料）をすると、お気に入りの人と鑑定履歴を会員アカウントに保存でき、ほかの端末からも見られます。",
    button: "登録する",
  },
  forgot: { lead: "登録したメールアドレスに、パスワードを設定しなおすためのメールを送ります。", button: "再設定用のメールを送る" },
};
const TABS = [
  ["login", "ログイン"],
  ["signup", "新規登録"],
] as const;

export function LoginForm() {
  const account = useAccount();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get("login");
    /* eslint-disable react-hooks/set-state-in-effect */
    if (result === "failed") {
      setMessage("メールのリンクからログインできませんでした。登録したときとは別のブラウザでひらいた場合は、確認がすんでいることがあります。メールアドレスとパスワードでログインしてみてください。");
    } else if (result === "reset-failed") {
      setMode("forgot");
      setMessage("リンクの期限が切れているか、メールを頼んだときとは別のブラウザでひらいた可能性があります。もう一度メールを送ってください。");
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  function go(next: Mode) {
    setMode(next);
    setPassword("");
    setMessage(null);
    setSentTo(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await (mode === "login" ? account.signIn(email, password) : mode === "signup" ? account.signUp(email, password) : account.requestPasswordReset(email));
    setBusy(false);
    if (!res.ok) return setMessage(res.message);
    setPassword("");
    /* ログインできたときは、カードの表示が会員の内容に切りかわる */
    if (mode !== "login") setSentTo(email.trim());
  }

  if (sentTo) {
    return (
      <>
        <p role="status">
          <b>{sentTo}</b> あてに、{mode === "signup" ? "登録の確認メール" : "パスワード再設定用のメール"}の手続きをしました。メールの中のリンクを、<b>このブラウザで</b>ひらいてください。
        </p>
        <p className="text-sm text-text-soft">
          届かないときは、迷惑メールのフォルダもご確認ください。
          {mode === "signup" ? "すでに登録ずみのアドレスには届きません。その場合は、ログインするか、パスワードを再設定してください。" : "登録されていないアドレスには届きません。"}
        </p>
        <div className="flex flex-wrap justify-center gap-x-4">
          <button type="button" className="link-btn" onClick={() => setSentTo(null)}>
            メールアドレスを入れなおす
          </button>
          <button type="button" className="link-btn" onClick={() => go("login")}>
            ログインへ
          </button>
          {mode === "signup" && (
            <button type="button" className="link-btn" onClick={() => go("forgot")}>
              パスワードを再設定する
            </button>
          )}
        </div>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {mode === "forgot" ? (
        <h3 className="mb-2 text-center font-head text-lg">パスワードの再設定</h3>
      ) : (
        <div className="login-modes" role="group" aria-label="ログインか新規登録かを選ぶ">
          {TABS.map(([m, label]) => (
            <button key={m} type="button" aria-pressed={mode === m} disabled={busy} onClick={() => go(m)}>
              {label}
            </button>
          ))}
        </div>
      )}
      <p>{TEXT[mode].lead}</p>
      <label className="mb-3 block">
        メールアドレス
        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          inputMode="email"
          required
          maxLength={254}
          className={inputClass}
          style={inputStyle}
        />
      </label>
      {mode !== "forgot" && (
        <PasswordInput
          key={mode}
          label="パスワード"
          hint={mode === "signup" ? `${PASSWORD_MIN}文字以上` : undefined}
          value={password}
          onChange={setPassword}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />
      )}
      <FormError message={message} />
      <button type="submit" className="btn btn--primary btn--block" disabled={busy || email.trim() === "" || (mode !== "forgot" && password === "")}>
        {busy ? "確認しています…" : TEXT[mode].button}
      </button>
      {mode === "login" && (
        <div className="mt-2 text-center">
          <button type="button" className="link-btn" disabled={busy} onClick={() => go("forgot")}>
            パスワードを忘れた方・まだ設定していない方
          </button>
        </div>
      )}
      {mode === "signup" && <p className="mt-2 text-sm text-text-soft">確認メールが届きます。メールの中のリンクをひらくと、登録が完了します。</p>}
      {mode === "forgot" && (
        <div className="mt-2 text-center">
          <button type="button" className="link-btn" disabled={busy} onClick={() => go("login")}>
            ログインにもどる
          </button>
        </div>
      )}
    </form>
  );
}
