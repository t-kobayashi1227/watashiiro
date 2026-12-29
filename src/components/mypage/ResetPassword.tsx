"use client";

/** メールのリンクから来た人が、新しいパスワードを決める画面 */
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAccount } from "@/lib/member/useMemberStore";
import { PASSWORD_MIN } from "@/lib/member/password-auth";
import { FormError, PasswordInput } from "./PasswordInput";

export function ResetPassword() {
  const account = useAccount();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  let body;
  if (!account.ready || !account.authChecked) {
    body = <p role="status">確認しています…</p>;
  } else if (done) {
    body = (
      <>
        <p role="status">新しいパスワードを設定しました。次からは、このパスワードでログインできます。</p>
        <Link href="/mypage" className="btn btn--primary btn--block">
          マイページへ
        </Link>
      </>
    );
  } else if (!account.user) {
    body = (
      <>
        <p>パスワードの設定には、メールで届くリンクが必要です。マイページの「パスワードを忘れた方」からお手続きください。</p>
        <Link href="/mypage#account" className="btn btn--ghost btn--block">
          マイページへ
        </Link>
      </>
    );
  } else {
    body = (
      <form
        noValidate
        onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          setBusy(true);
          setMessage(null);
          const res = await account.setNewPassword(password);
          setBusy(false);
          if (res.ok) setDone(true);
          else setMessage(res.message);
        }}
      >
        <p>
          <b>{account.user.email}</b> の新しいパスワードを決めてください。
        </p>
        <input type="text" name="email" autoComplete="username" value={account.user.email} readOnly hidden />
        <PasswordInput label="新しいパスワード" hint={`${PASSWORD_MIN}文字以上`} value={password} onChange={setPassword} autoComplete="new-password" />
        <FormError message={message} />
        <button type="submit" className="btn btn--primary btn--block" disabled={busy || password === ""}>
          {busy ? "設定しています…" : "このパスワードにする"}
        </button>
      </form>
    );
  }
  return (
    <section className="paper my-card" aria-labelledby="h-password">
      <h2 id="h-password">新しいパスワード</h2>
      {body}
    </section>
  );
}
