/**
 * わたしいろ ― お気に入りの人・鑑定履歴を、会員アカウント（Supabase）に保存する部分。
 *
 * ・保存の決まりごと（同意がないと保存しない／同じ日・同じ鑑定の履歴は1件にまとめる など）は
 *   ここに書き、データベースとのやりとりは MemberRepo にまかせる。
 *   テストでは MemberRepo を「メモリの中だけの偽物」に置きかえて確かめる。
 * ・本人以外の行を読めない／同意がないと書けない、はデータベース側（RLS）でも止めている
 *   （supabase/migrations/20261229000000_members.sql）。
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { FavoritePerson, HistoryEntry } from "./store";

export interface FavoriteRow {
  id: string;
  nickname: string;
  birth_date: string; // "YYYY-MM-DD"
  is_self: boolean;
}

export interface HistoryRow {
  id: string;
  menu_id: string;
  title: string;
  page: string;
  label: string;
  input: Record<string, string>;
  read_on: string; // "YYYY-MM-DD"
}

export type NewFavoriteRow = Omit<FavoriteRow, "id">;
export type NewHistoryRow = Omit<HistoryRow, "id">;

/** データベースとのやりとり（ログイン中の本人の分だけ） */
export interface MemberRepo {
  getConsent(): Promise<boolean>;
  setConsent(on: boolean): Promise<void>;
  listFavorites(): Promise<FavoriteRow[]>;
  insertFavorites(rows: NewFavoriteRow[]): Promise<void>;
  clearSelfFlag(): Promise<void>;
  deleteFavorite(id: string): Promise<void>;
  listHistory(): Promise<HistoryRow[]>;
  insertHistory(rows: NewHistoryRow[]): Promise<void>;
  deleteHistory(id: string): Promise<void>;
  deleteSameDayHistory(menuId: string, label: string, readOn: string): Promise<void>;
  clearHistory(): Promise<void>;
}

export const FAVORITES_MAX = 30;
export const HISTORY_MAX = 50;

const pad = (n: number) => String(n).padStart(2, "0");

/* ---------- 行 ⇔ 画面で使う形 ---------- */
export function toFavorite(r: FavoriteRow): FavoritePerson {
  const [y, m, d] = r.birth_date.split("-").map(Number);
  return { id: r.id, nickname: r.nickname, year: y, month: m, day: d, self: r.is_self };
}

export function toHistory(r: HistoryRow): HistoryEntry {
  return { id: r.id, date: r.read_on, menuId: r.menu_id, title: r.title, page: r.page, label: r.label, input: r.input };
}

export function favoriteRow(p: { nickname: string; year: number; month: number; day: number; self: boolean }): NewFavoriteRow {
  return { nickname: p.nickname.trim().slice(0, 20), birth_date: `${p.year}-${pad(p.month)}-${pad(p.day)}`, is_self: p.self };
}

/** 履歴に残す入力内容は、短い文字列だけにしぼる（データベースの大きさの上限より手前で止める） */
function cleanInput(input: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input).slice(0, 12)) {
    if (/^[a-zA-Z0-9_]{1,20}$/.test(k)) out[k] = String(v).slice(0, 60);
  }
  return out;
}

export function historyRow(e: { menuId: string; title: string; page: string; label: string; input: Record<string, string> }, readOn: string): NewHistoryRow {
  return {
    menu_id: e.menuId.slice(0, 40),
    title: e.title.slice(0, 80),
    page: e.page,
    label: e.label.slice(0, 120),
    input: cleanInput(e.input),
    read_on: readOn,
  };
}

/* ---------- 保存の決まりごと ---------- */
export interface CloudData {
  consent: boolean;
  favorites: FavoritePerson[];
  history: HistoryEntry[];
}

export async function loadAll(repo: MemberRepo): Promise<CloudData> {
  const consent = await repo.getConsent();
  if (!consent) return { consent, favorites: [], history: [] };
  const [f, h] = await Promise.all([repo.listFavorites(), repo.listHistory()]);
  return { consent, favorites: f.map(toFavorite), history: h.map(toHistory) };
}

export async function addFavorite(repo: MemberRepo, consent: boolean, p: { nickname: string; year: number; month: number; day: number; self: boolean }): Promise<boolean> {
  if (!consent) return false;
  if (p.self) await repo.clearSelfFlag();
  await repo.insertFavorites([favoriteRow(p)]);
  return true;
}

export async function recordReading(repo: MemberRepo, consent: boolean, entry: { menuId: string; title: string; page: string; label: string; input: Record<string, string> }, today: string): Promise<boolean> {
  if (!consent) return false;
  if (!/^\/[a-z0-9/-]{0,40}$/.test(entry.page)) return false;
  const row = historyRow(entry, today);
  await repo.deleteSameDayHistory(row.menu_id, row.label, today);
  await repo.insertHistory([row]);
  return true;
}

/**
 * この端末に保存してあったお気に入り・履歴を、アカウントへ移す。
 * 同じ人（同じニックネーム・生年月日）や同じ日の同じ鑑定は、二重に入れない。
 */
export async function importLocal(repo: MemberRepo, consent: boolean, local: { favorites: FavoritePerson[]; history: HistoryEntry[] }): Promise<{ favorites: number; history: number } | null> {
  if (!consent) return null;
  const [f, h] = await Promise.all([repo.listFavorites(), repo.listHistory()]);
  const favKey = (r: NewFavoriteRow) => `${r.nickname}|${r.birth_date}`;
  const histKey = (r: NewHistoryRow) => `${r.menu_id}|${r.label}|${r.read_on}`;
  const haveFav = new Set(f.map(favKey));
  const haveHist = new Set(h.map(histKey));
  const hasSelf = f.some((x) => x.is_self);

  const newFav = local.favorites
    .map((p) => favoriteRow(p))
    .filter((r) => !haveFav.has(favKey(r)) && haveFav.add(favKey(r)))
    .map((r) => (hasSelf ? { ...r, is_self: false } : r))
    .slice(-FAVORITES_MAX);
  /* 「わたし」は1人だけにする */
  let selfSeen = hasSelf;
  for (const r of newFav) {
    if (r.is_self && selfSeen) r.is_self = false;
    else if (r.is_self) selfSeen = true;
  }

  const newHist = local.history
    .filter((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.date) && /^\/[a-z0-9/-]{0,40}$/.test(e.page))
    .map((e) => historyRow(e, e.date))
    .filter((r) => !haveHist.has(histKey(r)) && haveHist.add(histKey(r)))
    .slice(0, HISTORY_MAX)
    .reverse(); /* 古いものから入れて、新しいものが後に残るようにする */

  if (newFav.length) await repo.insertFavorites(newFav);
  if (newHist.length) await repo.insertHistory(newHist);
  return { favorites: newFav.length, history: newHist.length };
}

/* ---------- Supabase 版の MemberRepo ---------- */
/** まとめて入れる行に、並び順どおりの時刻を1ミリ秒ずつずらして付ける（同じ時刻だと並びが乱れるため） */
function stamped<T extends object>(rows: T[], memberId: string): (T & { member_id: string; created_at: string })[] {
  const base = Date.now() - rows.length;
  return rows.map((r, i) => ({ ...r, member_id: memberId, created_at: new Date(base + i + 1).toISOString() }));
}

function check(res: { error: { message: string } | null }): void {
  if (res.error) throw new Error(res.error.message);
}

export function supabaseRepo(sb: SupabaseClient, memberId: string): MemberRepo {
  return {
    async getConsent() {
      const res = await sb.from("consents").select("withdrawn_at").eq("member_id", memberId).maybeSingle();
      check(res);
      return res.data !== null && res.data.withdrawn_at === null;
    },
    async setConsent(on) {
      if (on) {
        check(await sb.from("consents").upsert({ member_id: memberId, agreed_at: new Date().toISOString(), withdrawn_at: null }));
      } else {
        /* 同意をやめると、データベース側でお気に入り・履歴がすべて消える（トリガー） */
        check(await sb.from("consents").update({ withdrawn_at: new Date().toISOString() }).eq("member_id", memberId));
      }
    },
    async listFavorites() {
      const res = await sb.from("favorites").select("id, nickname, birth_date, is_self").order("created_at", { ascending: true });
      check(res);
      return (res.data ?? []) as FavoriteRow[];
    },
    async insertFavorites(rows) {
      check(await sb.from("favorites").insert(stamped(rows, memberId)));
    },
    async clearSelfFlag() {
      check(await sb.from("favorites").update({ is_self: false }).eq("member_id", memberId).eq("is_self", true));
    },
    async deleteFavorite(id) {
      check(await sb.from("favorites").delete().eq("id", id));
    },
    async listHistory() {
      const res = await sb.from("history").select("id, menu_id, title, page, label, input, read_on").order("created_at", { ascending: false }).limit(HISTORY_MAX);
      check(res);
      return (res.data ?? []) as HistoryRow[];
    },
    async insertHistory(rows) {
      check(await sb.from("history").insert(stamped(rows, memberId)));
    },
    async deleteHistory(id) {
      check(await sb.from("history").delete().eq("id", id));
    },
    async deleteSameDayHistory(menuId, label, readOn) {
      check(await sb.from("history").delete().eq("member_id", memberId).eq("menu_id", menuId).eq("label", label).eq("read_on", readOn));
    },
    async clearHistory() {
      check(await sb.from("history").delete().eq("member_id", memberId));
    },
  };
}
