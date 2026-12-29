import { describe, expect, it } from "vitest";
import * as cloud from "@/lib/member/cloud-store";
import type { FavoriteRow, HistoryRow, MemberRepo, NewFavoriteRow, NewHistoryRow } from "@/lib/member/cloud-store";

/** メモリの中だけで動く、データベースの代わり（RLS の「同意がないと書けない」もまねる） */
function memoryRepo(initialConsent = false) {
  let consent = initialConsent;
  let favs: FavoriteRow[] = [];
  let hist: HistoryRow[] = [];
  let n = 0;
  const needConsent = () => {
    if (!consent) throw new Error("new row violates row-level security policy");
  };
  const repo: MemberRepo = {
    async getConsent() {
      return consent;
    },
    async setConsent(on) {
      consent = on;
      if (!on) {
        favs = [];
        hist = [];
      }
    },
    async listFavorites() {
      return favs.map((x) => ({ ...x }));
    },
    async insertFavorites(rows: NewFavoriteRow[]) {
      needConsent();
      favs.push(...rows.map((r) => ({ ...r, id: `f${++n}` })));
      favs = favs.slice(-cloud.FAVORITES_MAX);
    },
    async clearSelfFlag() {
      favs.forEach((x) => (x.is_self = false));
    },
    async deleteFavorite(id) {
      favs = favs.filter((x) => x.id !== id);
    },
    async listHistory() {
      return hist.map((x) => ({ ...x }));
    },
    async insertHistory(rows: NewHistoryRow[]) {
      needConsent();
      /* 新しいものが先頭（listHistory は新しい順） */
      for (const r of rows) hist.unshift({ ...r, id: `h${++n}` });
      hist = hist.slice(0, cloud.HISTORY_MAX);
    },
    async deleteHistory(id) {
      hist = hist.filter((x) => x.id !== id);
    },
    async deleteSameDayHistory(menuId, label, readOn) {
      hist = hist.filter((x) => !(x.menu_id === menuId && x.label === label && x.read_on === readOn));
    },
    async clearHistory() {
      hist = [];
    },
  };
  return { repo, peek: () => ({ consent, favs, hist }) };
}

const entry = { menuId: "kaisei", title: "あの人の名字になったら？", page: "/kaisei", label: "山田→佐藤", input: { year: "1992", month: "8", day: "3" } };

describe("行と画面の形の変換", () => {
  it("お気に入り：生年月日を YYYY-MM-DD にし、ニックネームは20文字まで", () => {
    const row = cloud.favoriteRow({ nickname: "  はなちゃん ", year: 1992, month: 8, day: 3, self: true });
    expect(row).toEqual({ nickname: "はなちゃん", birth_date: "1992-08-03", is_self: true });
    expect(cloud.favoriteRow({ nickname: "あ".repeat(30), year: 2000, month: 1, day: 1, self: false }).nickname).toHaveLength(20);
    expect(cloud.toFavorite({ id: "x", ...row })).toEqual({ id: "x", nickname: "はなちゃん", year: 1992, month: 8, day: 3, self: true });
  });

  it("履歴：入力内容は短い文字列だけ残し、おかしな項目名は捨てる", () => {
    const row = cloud.historyRow({ ...entry, input: { year: "1992", "bad key!": "x", long: "あ".repeat(100) } }, "2026-12-29");
    expect(row.input).toEqual({ year: "1992", long: "あ".repeat(60) });
    expect(row.read_on).toBe("2026-12-29");
    expect(cloud.toHistory({ id: "h", ...row }).date).toBe("2026-12-29");
  });
});

describe("同意がないあいだは、何も保存しない", () => {
  it("お気に入りの追加・履歴の記録・端末からの移しかえは、同意がないと何もしない", async () => {
    const { repo, peek } = memoryRepo(false);
    expect(await cloud.addFavorite(repo, false, { nickname: "a", year: 2000, month: 1, day: 1, self: false })).toBe(false);
    expect(await cloud.recordReading(repo, false, entry, "2026-12-29")).toBe(false);
    expect(await cloud.importLocal(repo, false, { favorites: [], history: [] })).toBeNull();
    expect(peek().favs).toHaveLength(0);
    expect(peek().hist).toHaveLength(0);
  });

  it("同意していなければ、読み込みでもお気に入り・履歴を返さない", async () => {
    const { repo } = memoryRepo(false);
    expect(await cloud.loadAll(repo)).toEqual({ consent: false, favorites: [], history: [] });
  });

  it("同意をやめると、保存したものはすべて消える", async () => {
    const { repo } = memoryRepo(true);
    await cloud.addFavorite(repo, true, { nickname: "a", year: 2000, month: 1, day: 1, self: false });
    await cloud.recordReading(repo, true, entry, "2026-12-29");
    await repo.setConsent(false);
    await repo.setConsent(true);
    const data = await cloud.loadAll(repo);
    expect(data.favorites).toHaveLength(0);
    expect(data.history).toHaveLength(0);
  });
});

describe("お気に入り・履歴の決まりごと", () => {
  it("「わたし」は1人だけ", async () => {
    const { repo } = memoryRepo(true);
    await cloud.addFavorite(repo, true, { nickname: "a", year: 2000, month: 1, day: 1, self: true });
    await cloud.addFavorite(repo, true, { nickname: "b", year: 2001, month: 2, day: 2, self: true });
    const { favorites } = await cloud.loadAll(repo);
    expect(favorites.filter((p) => p.self).map((p) => p.nickname)).toEqual(["b"]);
  });

  it("同じ日・同じ鑑定・同じ入力の履歴は1件にまとめる。日が違えば別に残す", async () => {
    const { repo } = memoryRepo(true);
    await cloud.recordReading(repo, true, entry, "2026-12-29");
    await cloud.recordReading(repo, true, entry, "2026-12-29");
    await cloud.recordReading(repo, true, entry, "2026-12-30");
    const { history } = await cloud.loadAll(repo);
    expect(history.map((h) => h.date)).toEqual(["2026-12-30", "2026-12-29"]);
  });

  it("サイトの外のページは、履歴の「もう一度ひらく」先として保存しない", async () => {
    const { repo, peek } = memoryRepo(true);
    expect(await cloud.recordReading(repo, true, { ...entry, page: "https://example.com/" }, "2026-12-29")).toBe(false);
    expect(await cloud.recordReading(repo, true, { ...entry, page: "//example.com" }, "2026-12-29")).toBe(false);
    expect(peek().hist).toHaveLength(0);
  });
});

describe("この端末の記録をアカウントへ移す", () => {
  const localFavs = [
    { id: "l1", nickname: "わたし", year: 1992, month: 8, day: 3, self: true },
    { id: "l2", nickname: "はな", year: 1995, month: 4, day: 10, self: false },
  ];
  const localHist = [
    { id: "lh2", date: "2026-12-28", ...entry, label: "新しい" },
    { id: "lh1", date: "2026-12-20", ...entry, label: "古い" },
    { id: "bad", date: "きのう", ...entry, label: "日付がおかしい" },
  ];

  it("移した件数を返し、新しい順の並びを保つ。おかしな日付の履歴は移さない", async () => {
    const { repo } = memoryRepo(true);
    const done = await cloud.importLocal(repo, true, { favorites: localFavs, history: localHist });
    expect(done).toEqual({ favorites: 2, history: 2 });
    const data = await cloud.loadAll(repo);
    expect(data.favorites.map((p) => p.nickname)).toEqual(["わたし", "はな"]);
    expect(data.history.map((h) => h.label)).toEqual(["新しい", "古い"]);
  });

  it("2回移しても二重にならない。アカウントにすでに「わたし」がいれば、端末の「わたし」は普通の人として入れる", async () => {
    const { repo } = memoryRepo(true);
    await cloud.addFavorite(repo, true, { nickname: "本人", year: 1990, month: 1, day: 1, self: true });
    await cloud.importLocal(repo, true, { favorites: localFavs, history: localHist });
    const again = await cloud.importLocal(repo, true, { favorites: localFavs, history: localHist });
    expect(again).toEqual({ favorites: 0, history: 0 });
    const { favorites, history } = await cloud.loadAll(repo);
    expect(favorites).toHaveLength(3);
    expect(favorites.filter((p) => p.self).map((p) => p.nickname)).toEqual(["本人"]);
    expect(history).toHaveLength(2);
  });
});
