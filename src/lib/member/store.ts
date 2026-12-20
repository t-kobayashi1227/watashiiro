/**
 * わたしいろ ― お気に入りの人・鑑定履歴（ご本人が同意したときだけ保存）
 * 元データ：js/member-store.js
 * ・同意がないあいだは、何も保存しない。
 * ・今は「この端末（ブラウザ）の中」にだけ保存する。サーバーには送らない。
 *   本番では、会員アカウントにひもづけてサーバーに保存する予定（設計メモ_有料化.md）。
 * ・同意をやめると、保存していたものはすべて消える。
 */
export interface FavoritePerson {
  id: string;
  nickname: string;
  year: number;
  month: number;
  day: number;
  self: boolean;
}

export interface HistoryEntry {
  id: string;
  date: string;
  menuId: string;
  title: string;
  page: string;
  label: string;
  input: Record<string, string>;
}

const KEYS = {
  consent: "watashiiro-consent",
  fav: "watashiiro-favorites",
  hist: "watashiiro-history",
  prefill: "watashiiro-prefill",
};

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

export function storeAvailable(): boolean {
  if (!hasWindow()) return false;
  try {
    const t = "__w";
    window.localStorage.setItem(t, t);
    window.localStorage.removeItem(t);
    return true;
  } catch {
    return false;
  }
}

function read<T>(key: string): T[] {
  if (!storeAvailable()) return [];
  try {
    return JSON.parse(window.localStorage.getItem(key) || "[]") as T[];
  } catch {
    return [];
  }
}
function write<T>(key: string, value: T[]): void {
  if (storeAvailable() && hasConsent()) window.localStorage.setItem(key, JSON.stringify(value));
}

export function hasConsent(): boolean {
  return storeAvailable() && window.localStorage.getItem(KEYS.consent) === "1";
}
export function setConsent(on: boolean): void {
  if (!storeAvailable()) return;
  if (on) {
    window.localStorage.setItem(KEYS.consent, "1");
    return;
  }
  clearAll();
}
export function clearAll(): void {
  if (!hasWindow()) return;
  [KEYS.consent, KEYS.fav, KEYS.hist].forEach((k) => window.localStorage.removeItem(k));
}
function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ---------- お気に入りの人 ---------- */
export function favorites(): FavoritePerson[] {
  return read<FavoritePerson>(KEYS.fav);
}
export function addFavorite(p: { nickname: string; year: number; month: number; day: number; self: boolean }): FavoritePerson | null {
  if (!hasConsent()) return null;
  const list = favorites();
  if (p.self) list.forEach((x) => (x.self = false));
  const item: FavoritePerson = { id: uid(), nickname: p.nickname.slice(0, 20), year: p.year, month: p.month, day: p.day, self: p.self };
  list.push(item);
  write(KEYS.fav, list.slice(-30));
  return item;
}
export function removeFavorite(id: string): void {
  write(KEYS.fav, favorites().filter((x) => x.id !== id));
}

/* ---------- 鑑定履歴 ---------- */
export function history(): HistoryEntry[] {
  return read<HistoryEntry>(KEYS.hist);
}
export function removeHistory(id: string): void {
  write(KEYS.hist, history().filter((x) => x.id !== id));
}
export function clearHistory(): void {
  write(KEYS.hist, []);
}
function todayStrLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function recordReading(entry: { menuId: string; title: string; page: string; label: string; input: Record<string, string> }): void {
  if (!hasConsent()) return;
  const today = todayStrLocal();
  const list = history().filter((x) => !(x.menuId === entry.menuId && x.label === entry.label && x.date === today));
  list.unshift({ id: uid(), date: today, ...entry });
  write(KEYS.hist, list.slice(0, 50));
}

/* ---------- もう一度ひらく（入力欄に入れて、次に開いたときに使う） ---------- */
export function openWith(page: string, input: Record<string, string>): void {
  if (!hasWindow()) return;
  try {
    window.sessionStorage.setItem(KEYS.prefill, JSON.stringify({ page, input }));
  } catch {
    /* 保存できない環境では何もしない */
  }
  window.location.href = page;
}
/** 自分のページ（例："/monthly"）用の、戻ってきた入力内容を取り出す。一度読んだら消える */
export function readPrefill(page: string): Record<string, string> | null {
  if (!hasWindow()) return null;
  let raw: string | null;
  try {
    raw = window.sessionStorage.getItem(KEYS.prefill);
  } catch {
    return null;
  }
  if (!raw) return null;
  let v: { page: string; input: Record<string, string> } | null = null;
  try {
    v = JSON.parse(raw) as { page: string; input: Record<string, string> };
  } catch {
    v = null;
  }
  if (!v || v.page !== page) return null;
  try {
    window.sessionStorage.removeItem(KEYS.prefill);
  } catch {
    /* 無視してよい */
  }
  return v.input;
}
