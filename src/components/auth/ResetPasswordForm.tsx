"use client";

/**
 * パスワード再設定メールのリンクから戻ってくる場所（/auth/reset-password）。
 * 管理者（/admin）・会員（/mypage）のどちらからでも、ここに戻ってくる。
 * どちらから来たかは、メールのリンクに付けた next（例："/mypage"）で判断する。next が無ければ、
 * これまでどおり管理画面（/admin）向けとして扱う。
 * /auth/callback がメールのリンクのコードをログイン（クッキー）に替えたあと、ここに来る。
 * そのログインは「新しいパスワードを決めるため」だけのもので、本当のログイン状態とは区別していない
 * （Supabase の仕組みでは同じセッション）。入力できるのはパスワードの変更だけ。
 */
import { useEffect, useState, type FormEvent } from "react";
import { confirmPasswordReset, hasPasswordResetSession } from "@/lib/auth/password-reset";

const inputClass = "mt-1 w-full rounded-[10px] border border-[#CFC2B8] bg-white px-2.5 py-2 text-base text-[#3F3532]";

type Status = "checking" | "ready" | "expired" | "done";

/** next が無い・おかしいときは、これまでどおり管理画面向けとして扱う */
function resolveNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\") || /[\r\n\t]/.test(raw)) return "/admin";
  return raw;
}

function destination(next: string): string {
  return next.startsWith("/admin") ? "管理画面" : "マイページ";
}

export function ResetPasswordForm() {
  const [status, setStatus] = useState<Status>("checking");
  const [next, setNext] = useState("/admin");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNext(resolveNext(new URLSearchParams(window.location.search).get("next")));
    void hasPasswordResetSession().then((ok) => setStatus(ok ? "ready" : "expired"));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setMessage("入力したパスワードが一致しません。");
      return;
    }
    setBusy(true);
    setMessage(null);
    const res = await confirmPasswordReset(password);
    setBusy(false);
    if (res.ok) setStatus("done");
    else setMessage(res.message);
  }

  const dest = destination(next);

  return (
    <div className="mx-auto my-20 max-w-[480px] rounded-2xl border border-[#E4D9D1] bg-white p-6">
      <h1 className="mb-2 text-lg font-bold">パスワードの再設定</h1>

      {status === "checking" && <p className="text-[15px] text-[#6E605A]">確認しています…</p>}

      {status === "expired" && (
        <>
          <p className="text-[15px] text-[#6E605A]">
            このリンクはすでに使われたか、期限が切れています。{dest}のログイン画面から、もう一度メールを送ってください。
          </p>
          <a href={next} className="link-btn mt-2.5 inline-block">
            {dest}にもどる
          </a>
        </>
      )}

      {status === "ready" && (
        <form onSubmit={handleSubmit} noValidate className="grid gap-3">
          <p className="text-[15px] text-[#6E605A]">新しいパスワード（8文字以上）を入力してください。</p>
          <label className="block text-sm font-bold text-[#3F3532]">
            新しいパスワード
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              className={inputClass}
            />
          </label>
          <label className="block text-sm font-bold text-[#3F3532]">
            もう一度入力
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              className={inputClass}
            />
          </label>
          {message && (
            <p className="text-[14px] text-[#8e3b3b]" role="alert">
              {message}
            </p>
          )}
          <button
            type="submit"
            className="min-h-11 rounded-full border border-[#A0544F] bg-[#A0544F] px-4 py-2 text-sm text-white disabled:opacity-60"
            disabled={busy || password === "" || confirm === ""}
          >
            {busy ? "変更しています…" : "パスワードを変更する"}
          </button>
        </form>
      )}

      {status === "done" && (
        <>
          <p className="text-[15px] text-[#6E605A]">パスワードを変更しました。</p>
          <a href={next} className="link-btn mt-2.5 inline-block">
            {dest}を開く
          </a>
        </>
      )}
    </div>
  );
}
