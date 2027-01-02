"use client";

/**
 * マイページの「ログイン」カード。
 * メールアドレス＋パスワードでログインする。会員登録はメールアドレスだけ入力し、
 * パスワードを決めるためのメールが届く（パスワードを忘れたときの再設定も同じしくみ）。
 * Supabase が未設定なら何も出さない。
 */
import { useEffect, useState, type FormEvent } from "react";
import { useAccount } from "@/lib/member/useMemberStore";

const inputClass = "mt-1 min-h-[52px] w-full border border-line bg-bg px-3.5 py-2.5 text-base text-text";
const inputStyle = { borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" };

type AuthMode = "login" | "signup" | "forgot";

const AUTH_COPY: Record<AuthMode, { lead: string; submit: string; sentLead: string }> = {
  login: {
    lead: "ログインすると、お気に入りの人と鑑定履歴を会員アカウントに保存でき、ほかの端末からも見られます。",
    submit: "ログインする",
    sentLead: "",
  },
  signup: {
    lead: "会員登録（無料）すると、お気に入りの人と鑑定履歴を保存でき、ほかの端末からも見られます。",
    submit: "登録用のメールを送る",
    sentLead: "に、パスワードを決めるためのメールを送りました。",
  },
  forgot: {
    lead: "登録したメールアドレスに、パスワードを再設定するためのメールを送ります。",
    submit: "再設定用のメールを送る",
    sentLead: "に、パスワードを再設定するためのメールを送りました。",
  },
};

function LoginForm() {
  const account = useAccount();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("login") === "failed") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessage("ログインできませんでした。リンクの期限が切れているか、別のブラウザで開いた可能性があります。もう一度お試しください。");
    }
  }, []);

  function switchMode(next: AuthMode) {
    setMode(next);
    setPassword("");
    setMessage(null);
    setSentTo(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setMessage(null);
    const res = mode === "login" ? await account.signIn(email, password) : mode === "signup" ? await account.signUp(email) : await account.sendPasswordReset(email);
    setSending(false);
    if (!res.ok) {
      setMessage(res.message);
    } else if (mode !== "login") {
      setSentTo(email.trim());
    }
  }

  const copy = AUTH_COPY[mode];

  if (sentTo) {
    return (
      <>
        <p>
          <b>{sentTo}</b> {copy.sentLead} メールの中のリンクを、<b>このブラウザで</b>ひらいてください。
        </p>
        <p className="text-sm text-text-soft">届かないときは、迷惑メールのフォルダもご確認ください。</p>
        <button type="button" className="link-btn" onClick={() => switchMode("login")}>
          ログインにもどる
        </button>
      </>
    );
  }

  return (
    <>
      <div className="auth-tabs" role="tablist" aria-label="ログイン・新規登録の切りかえ">
        <button type="button" role="tab" aria-selected={mode === "login"} className="auth-tab" onClick={() => switchMode("login")}>
          ログイン
        </button>
        <button type="button" role="tab" aria-selected={mode === "signup"} className="auth-tab" onClick={() => switchMode("signup")}>
          新規登録
        </button>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <p>{copy.lead}</p>
        <label className="mb-3 block">
          メールアドレス
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required maxLength={254} className={inputClass} style={inputStyle} />
        </label>
        {mode === "login" && (
          <label className="mb-3 block">
            パスワード
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className={inputClass}
              style={inputStyle}
            />
          </label>
        )}
        {message && (
          <p className="mb-2 text-sm text-[#8e3b3b]" role="alert">
            {message}
          </p>
        )}
        <button type="submit" className="btn btn--primary btn--block" disabled={sending || email.trim() === "" || (mode === "login" && password === "")}>
          {sending ? "送信しています…" : copy.submit}
        </button>
        {mode === "login" ? (
          <p className="mt-2 text-sm text-text-soft">
            <button type="button" className="link-btn" onClick={() => switchMode("forgot")}>
              パスワードをお忘れですか
            </button>
            ／はじめての方は「新規登録」タブからどうぞ。
          </p>
        ) : mode === "signup" ? (
          <p className="mt-2 text-sm text-text-soft">登録ずみの方は「ログイン」タブからどうぞ。</p>
        ) : (
          <p className="mt-2 text-sm text-text-soft">
            <button type="button" className="link-btn" onClick={() => switchMode("login")}>
              ログインにもどる
            </button>
          </p>
        )}
      </form>
    </>
  );
}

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
      <h2 id="h-account">ログイン</h2>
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
          <DeleteAccount />
        </>
      ) : (
        <LoginForm />
      )}
    </section>
  );
}
