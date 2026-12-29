"use client";

/** ログイン中の、パスワードの変更（マイページの中） */
import { useState, type FormEvent } from "react";
import { useAccount } from "@/lib/member/useMemberStore";
import { PASSWORD_MIN } from "@/lib/member/password-auth";
import { FormError, PasswordInput } from "./PasswordInput";

export function ChangePassword() {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  function close() {
    setOpen(false);
    setCurrent("");
    setNext("");
    setMessage(null);
  }

  async function run(action: () => ReturnType<typeof account.changePassword>, success: string) {
    setBusy(true);
    setMessage(null);
    const res = await action();
    setBusy(false);
    if (!res.ok) return setMessage(res.message);
    close();
    setDone(success);
  }

  if (!open) {
    return (
      <div>
        {done && (
          <p className="text-sm" role="status">
            {done}
          </p>
        )}
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setDone(null);
            setOpen(true);
          }}
        >
          パスワードを変更する
        </button>
      </div>
    );
  }
  return (
    <form
      className="del-zone"
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void run(() => account.changePassword(current, next), "パスワードを変更しました。ほかの端末ではログアウトされます。");
      }}
    >
      {/* パスワード管理の機能が、どのアカウントの変更か分かるようにする */}
      <input type="text" name="email" autoComplete="username" value={account.user?.email ?? ""} readOnly hidden />
      <PasswordInput label="今のパスワード" value={current} onChange={setCurrent} autoComplete="current-password" />
      <PasswordInput label="新しいパスワード" hint={`${PASSWORD_MIN}文字以上`} value={next} onChange={setNext} autoComplete="new-password" />
      <FormError message={message} />
      <div className="btn-row">
        <button type="submit" className="btn btn--primary" disabled={busy || current === "" || next === ""}>
          {busy ? "確認しています…" : "変更する"}
        </button>
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={close}>
          やめる
        </button>
      </div>
      <button
        type="button"
        className="link-btn"
        disabled={busy}
        onClick={() => void run(() => account.requestPasswordReset(account.user?.email ?? ""), "再設定用のメールを送りました。メールの中のリンクを、このブラウザでひらいてください。")}
      >
        今のパスワードを忘れた・まだ設定していない
      </button>
    </form>
  );
}
