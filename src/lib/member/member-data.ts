"use client";

/**
 * わたしいろ ― ログインの状態と、お気に入り・履歴の保存先をまとめて管理する（ブラウザ専用）。
 *
 * ・ログインしていない／Supabase が未設定 → 今までどおり「この端末の中」（store.ts）
 * ・ログイン中 → 会員アカウント（Supabase。cloud-store.ts）
 * どの画面からも同じ状態を見られるよう、ここで1つだけ持つ。
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { getBrowserSupabase } from "@/lib/supabase/client";
import * as local from "./store";
import * as cloud from "./cloud-store";
import type { FavoritePerson, HistoryEntry } from "./store";
import type { Member } from "./shop";

export interface AccountUser {
  id: string;
  email: string;
}

export interface MemberSnapshot {
  /** ブラウザで動き始めたか（サーバーでの表示中は false） */
  ready: boolean;
  /** ログイン機能が使えるか（Supabase の設定があるか） */
  loginEnabled: boolean;
  /** ログイン状態を確かめ終わったか */
  authChecked: boolean;
  user: AccountUser | null;
  /** サーバーで確かめた会員状態。未ログイン・確認中は null */
  membership: Member | null;
  membershipError: string | null;
  backend: "local" | "cloud";
  /** 会員アカウントのデータを読み込み中か */
  loading: boolean;
  error: string | null;
  available: boolean;
  consent: boolean;
  favorites: FavoritePerson[];
  history: HistoryEntry[];
  /** この端末に残っている記録の件数（ログイン中に、アカウントへ移すか聞くため） */
  localCounts: { favorites: number; history: number };
}

const SERVER_SNAPSHOT: MemberSnapshot = {
  ready: false,
  loginEnabled: false,
  authChecked: false,
  user: null,
  membership: null,
  membershipError: null,
  backend: "local",
  loading: false,
  error: null,
  available: false,
  consent: false,
  favorites: [],
  history: [],
  localCounts: { favorites: 0, history: 0 },
};

let snap: MemberSnapshot = SERVER_SNAPSHOT;
let started = false;
let sb: SupabaseClient | null = null;
let repo: cloud.MemberRepo | null = null;
let loaded: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

function set(patch: Partial<MemberSnapshot>): void {
  snap = { ...snap, ...patch };
  listeners.forEach((l) => l());
}

function localCounts() {
  return local.hasConsent() ? { favorites: local.favorites().length, history: local.history().length } : { favorites: 0, history: 0 };
}

function readLocal(): Partial<MemberSnapshot> {
  return {
    backend: "local",
    available: local.storeAvailable(),
    consent: local.hasConsent(),
    favorites: local.favorites(),
    history: local.history(),
    localCounts: localCounts(),
    loading: false,
  };
}

const FRIENDLY_ERROR = "保存先との通信がうまくいきませんでした。時間をおいて、もう一度お試しください。";

async function reloadCloud(): Promise<void> {
  if (!repo) return;
  set({ loading: true, error: null });
  try {
    const data = await cloud.loadAll(repo);
    set({ ...data, backend: "cloud", available: true, loading: false, localCounts: localCounts() });
  } catch {
    set({ loading: false, error: FRIENDLY_ERROR });
  }
}

/** 会員状態を読み直す（表示用。鑑定を返してよいかは、そのつどサーバーが判断する） */
export async function reloadMembership(): Promise<void> {
  const id = snap.user?.id;
  if (!id) return;
  set({ membership: null, membershipError: null });
  let patch: Partial<MemberSnapshot>;
  try {
    const res = await fetch("/api/me", { cache: "no-store" });
    const body = (await res.json()) as Member;
    if (!res.ok || body.status === "guest") throw new Error("me failed");
    patch = { membership: body };
  } catch {
    patch = { membershipError: "会員情報を確認できませんでした。時間をおいて、もう一度お試しください。" };
  }
  /* 待っている間にログアウト・別の人でログインしていたら、結果を捨てる */
  if (snap.user?.id === id) set(patch);
}

function applyUser(user: AccountUser | null): void {
  if (user?.id === snap.user?.id && snap.authChecked) return;
  if (user && sb) {
    repo = cloud.supabaseRepo(sb, user.id);
    set({ user, authChecked: true, backend: "cloud", consent: false, favorites: [], history: [] });
    loaded = reloadCloud();
    void reloadMembership();
  } else {
    repo = null;
    set({ user: null, membership: null, membershipError: null, authChecked: true, error: null, ...readLocal() });
    loaded = Promise.resolve();
  }
}

function start(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  sb = getBrowserSupabase();
  set({ ...readLocal(), ready: true, loginEnabled: sb !== null, authChecked: sb === null });
  if (!sb) return;
  const client = sb;
  loaded = client.auth
    .getUser()
    .then(({ data }) => {
      applyUser(data.user ? { id: data.user.id, email: data.user.email ?? "" } : null);
      return loaded; /* applyUser が始めた読み込みが終わるまで待てるようにする */
    })
    .catch(() => applyUser(null));
  client.auth.onAuthStateChange((_event, session) => {
    /* この中で Supabase を直接呼ぶと固まることがあるため、ひと呼吸おいてから処理する */
    const u = session?.user;
    setTimeout(() => applyUser(u ? { id: u.id, email: u.email ?? "" } : null), 0);
  });
}

export function subscribe(listener: () => void): () => void {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getSnapshot = (): MemberSnapshot => snap;
export const getServerSnapshot = (): MemberSnapshot => SERVER_SNAPSHOT;

/** 会員アカウントへの書きこみを行い、終わったら読み直す。失敗したらお知らせを出す */
async function cloudDo(fn: (r: cloud.MemberRepo) => Promise<unknown>): Promise<void> {
  if (!repo) return;
  try {
    await fn(repo);
  } catch {
    set({ error: FRIENDLY_ERROR });
  }
  await reloadCloud();
}

/* ---------- 画面から呼ぶ操作 ---------- */
export async function setConsent(on: boolean): Promise<void> {
  if (snap.backend === "cloud") return cloudDo((r) => r.setConsent(on));
  local.setConsent(on);
  set(readLocal());
}

export async function addFavorite(p: { nickname: string; year: number; month: number; day: number; self: boolean }): Promise<void> {
  if (snap.backend === "cloud") return cloudDo((r) => cloud.addFavorite(r, snap.consent, p));
  local.addFavorite(p);
  set(readLocal());
}

export async function removeFavorite(id: string): Promise<void> {
  if (snap.backend === "cloud") return cloudDo((r) => r.deleteFavorite(id));
  local.removeFavorite(id);
  set(readLocal());
}

export async function removeHistory(id: string): Promise<void> {
  if (snap.backend === "cloud") return cloudDo((r) => r.deleteHistory(id));
  local.removeHistory(id);
  set(readLocal());
}

export async function clearHistory(): Promise<void> {
  if (snap.backend === "cloud") return cloudDo((r) => r.clearHistory());
  local.clearHistory();
  set(readLocal());
}

function todayStrLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export async function recordReading(entry: { menuId: string; title: string; page: string; label: string; input: Record<string, string> }): Promise<void> {
  start();
  /* ログイン状態・同意の読み込みが終わるのを待ってから、保存先を決める */
  await loaded;
  if (snap.backend === "cloud") {
    if (!snap.consent) return;
    return cloudDo((r) => cloud.recordReading(r, snap.consent, entry, todayStrLocal()));
  }
  local.recordReading(entry);
  set(readLocal());
}

/* ---------- ログイン・会員登録・パスワード再設定・ログアウト・退会 ---------- */
function validEmail(address: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) && address.length <= 254;
}

/** signUp にだけ渡す、本人も使わない捨てパスワード。本当のパスワードは、あとでメールのリンクから決めてもらう */
function throwawayPassword(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * パスワードを決める（決めなおす）ためのメールを送る。会員登録の続きにも、パスワードを忘れたときにも使う。
 * ログイン・会員登録の操作はボタンを押した時点でだけ行われ、start() を待つ必要が無いよう、
 * ここだけは（start() が入れる）モジュール内の sb ではなく、そのつど getBrowserSupabase() を呼ぶ。
 */
async function sendPasswordLink(client: SupabaseClient, address: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const { error } = await client.auth.resetPasswordForEmail(address, {
    redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(`/auth/reset-password?next=${encodeURIComponent("/mypage")}`)}`,
  });
  if (error) {
    if (error.status === 429) return { ok: false, message: "送信が続いたため、少し時間をおいてからお試しください。" };
    return { ok: false, message: "メールを送れませんでした。時間をおいて、もう一度お試しください。" };
  }
  return { ok: true };
}

export async function signInMember(email: string, password: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const client = getBrowserSupabase();
  if (!client) return { ok: false, message: "ログイン機能は、ただいま準備中です。" };
  const address = email.trim();
  if (!validEmail(address)) return { ok: false, message: "メールアドレスの形を確認してください。" };
  if (password === "") return { ok: false, message: "パスワードを入力してください。" };

  const { error } = await client.auth.signInWithPassword({ email: address, password });
  if (error) {
    if (error.status === 429) return { ok: false, message: "ログインの試行が続いたため、少し時間をおいてからお試しください。" };
    return { ok: false, message: "メールアドレスまたはパスワードが違います。" };
  }
  return { ok: true };
}

/**
 * 会員登録はメールアドレスだけ。パスワードは、このあとメールで届くリンクから決めてもらう
 * （登録の時点ではまだパスワードが無いので、ここではログイン状態にしない）。
 */
export async function signUpMember(email: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const client = getBrowserSupabase();
  if (!client) return { ok: false, message: "ログイン機能は、ただいま準備中です。" };
  const address = email.trim();
  if (!validEmail(address)) return { ok: false, message: "メールアドレスの形を確認してください。" };

  const { data, error } = await client.auth.signUp({ email: address, password: throwawayPassword() });
  if (error) {
    if (error.status === 429) return { ok: false, message: "試行が続いたため、少し時間をおいてからお試しください。" };
    return { ok: false, message: "登録できませんでした。時間をおいて、もう一度お試しください。" };
  }
  /* すでに登録ずみのメールアドレスのとき、Supabase はエラーにせず「identities が空」のユーザーを返す
     （登録ずみかどうかを外から分からなくするため）。ここで、こちらだけに分かるよう伝える */
  if (data.user && data.user.identities?.length === 0) {
    return { ok: false, message: "このメールアドレスは、すでに登録されています。ログインするか、パスワードをお忘れの場合は再設定してください。" };
  }
  /* メール確認が不要な設定だと、signUp の時点でログインしてしまう。パスワードを決めるまでは
     ログイン状態にしないよう、いったんログアウトする */
  if (data.session) await client.auth.signOut({ scope: "local" }).catch(() => undefined);

  return sendPasswordLink(client, address);
}

/** パスワードを忘れたときの再設定メールを送る。存在しないメールアドレスでも、同じ「送った」という返事をする */
export async function sendMemberPasswordReset(email: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const client = getBrowserSupabase();
  if (!client) return { ok: false, message: "ログイン機能は、ただいま準備中です。" };
  const address = email.trim();
  if (!validEmail(address)) return { ok: false, message: "メールアドレスの形を確認してください。" };
  return sendPasswordLink(client, address);
}

export async function signOut(): Promise<void> {
  if (!sb) return;
  await sb.auth.signOut();
  applyUser(null);
}

export async function deleteAccount(): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    const res = await fetch("/api/account/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return { ok: false, message: body.error ?? "退会の手続きができませんでした。" };
  } catch {
    return { ok: false, message: "退会の手続きができませんでした。時間をおいて、もう一度お試しください。" };
  }
  /* サーバーでログイン情報は消えているので、この端末の記録だけを片付ける */
  await sb?.auth.signOut({ scope: "local" }).catch(() => undefined);
  applyUser(null);
  return { ok: true };
}

/** この端末の記録を会員アカウントへ移し、移し終えたら端末からは消す */
export async function importLocalToAccount(): Promise<{ ok: true; favorites: number; history: number } | { ok: false; message: string }> {
  if (!repo || snap.backend !== "cloud") return { ok: false, message: "ログインしてからお試しください。" };
  if (!snap.consent) return { ok: false, message: "先に、下の「お気に入りの人」か「鑑定履歴」で保存に同意してください。" };
  try {
    const done = await cloud.importLocal(repo, snap.consent, { favorites: local.favorites(), history: local.history() });
    if (!done) return { ok: false, message: "保存への同意を確認できませんでした。" };
    local.clearAll();
    await reloadCloud();
    return { ok: true, ...done };
  } catch {
    await reloadCloud();
    return { ok: false, message: FRIENDLY_ERROR };
  }
}

/** この端末の記録だけを消す（アカウントのデータはそのまま） */
export function clearLocalCopy(): void {
  local.clearAll();
  set({ localCounts: localCounts() });
}
