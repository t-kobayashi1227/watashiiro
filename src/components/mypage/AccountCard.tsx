"use client";

/**
 * マイページの「ログイン・新規登録」カード。
 * メールアドレスとパスワードで行う。Supabase が未設定なら何も出さない。
 */
import { useState } from "react";
import { useAccount } from "@/lib/member/useMemberStore";
import { ChangePassword } from "./ChangePassword";
import { LoginForm } from "./LoginForm";

function ImportLocal() {
  const account = useAccount();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { favorites, history } = account.localCounts;
  if (favorites + history === 0) return message ? <p className="text-sm text-text-soft" role="status">{message}</p> : null;

  return (
    <div className="del-zone">
      <p className="text-sm">
        この端末に、ログイン前に保存したお気に入りの人 {favorites}件・鑑定履歴 {history}件 があります。
      </p>
      {message && (
        <p className="mb-2 text-sm text-[#8e3b3b]" role="alert">
          {message}
        </p>
      )}
      <div className="btn-row">
        <button
          type="button"
          className="btn btn--primary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const res = await account.importLocalToAccount();
            setBusy(false);
            setMessage(res.ok ? `アカウントに移しました（お気に入りの人 ${res.favorites}件・鑑定履歴 ${res.history}件）。` : res.message);
          }}
        >
          アカウントに移す
        </button>
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={account.clearLocalCopy}>
          この端末から消す
        </button>
      </div>
    </div>
  );
}

function DeleteAccount() {
  const account = useAccount();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!confirming) {
    return (
      <button type="button" className="link-btn link-btn--del" onClick={() => setConfirming(true)}>
        退会する
      </button>
    );
  }
  return (
    <div className="del-zone">
      <p className="pw-state pw-state--warn">退会すると、会員アカウントと、保存したお気に入りの人・鑑定履歴がすべて消え、元に戻せません。</p>
      {message && (
        <p className="mb-2 text-sm text-[#8e3b3b]" role="alert">
          {message}
        </p>
      )}
      <div className="btn-row">
        <button
          type="button"
          className="btn btn--primary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const res = await account.deleteAccount();
            setBusy(false);
            if (!res.ok) setMessage(res.message);
          }}
        >
          退会する
        </button>
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => setConfirming(false)}>
          やめる
        </button>
      </div>
    </div>
  );
}

export function AccountCard() {
  const account = useAccount();
  if (!account.ready || !account.loginEnabled) return null;

  return (
    <section className="paper my-card" id="account" aria-labelledby="h-account">
      <h2 id="h-account">{account.user ? "ログイン中のアカウント" : "ログイン・新規登録"}</h2>
      {!account.authChecked ? (
        <p className="text-sm text-text-soft" role="status">
          ログインの状態を確認しています…
        </p>
      ) : account.user ? (
        <>
          <p>
            <b>{account.user.email}</b> でログインしています。
          </p>
          <ImportLocal />
          <div className="btn-row">
            <button type="button" className="btn btn--ghost" onClick={account.signOut}>
              ログアウト
            </button>
          </div>
          <ChangePassword />
          <DeleteAccount />
        </>
      ) : (
        <LoginForm />
      )}
    </section>
  );
}
