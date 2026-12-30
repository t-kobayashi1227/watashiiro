/**
 * GET /api/admin/stats ― 誰に数字を返すか（と、返さないか）を確かめる。
 * Supabase への接続は偽物に置きかえる（本物のデータベースには触らない）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAdminEmail, parseAdminEmails } from "@/lib/admin/access";
import { toMemberStats } from "@/lib/admin/stats";

const RAW = {
  today: "2026-12-30",
  members_now: 12,
  by_status: { registered: 10, active: 2 },
  new_today: 1,
  new_7days: 3,
  new_30days: 8,
  new_this_month: 5,
  registered_total: 14,
  deleted_total: 2,
  deleted_30days: 1,
  consent_active: 7,
  consent_withdrawn: 1,
  using_favorites: 4,
  using_history: 3,
  daily: [{ date: "2026-12-30", registered: 1, deleted: 0 }],
};

const state = {
  configured: true,
  user: null as { id: string; email?: string } | null,
  adminAvailable: true,
  rpcError: null as { message: string } | null,
  called: [] as string[],
};

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabase: async () =>
    state.configured ? { auth: { getUser: async () => ({ data: { user: state.user }, error: null }) } } : null,
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminSupabase: () =>
    state.adminAvailable
      ? {
          rpc: async (name: string) => {
            state.called.push(name);
            return state.rpcError ? { data: null, error: state.rpcError } : { data: RAW, error: null };
          },
        }
      : null,
}));

const { GET } = await import("@/app/api/admin/stats/route");
const ADMIN = { id: "u1", email: "unei@example.com" };

beforeEach(() => {
  state.configured = true;
  state.user = null;
  state.adminAvailable = true;
  state.rpcError = null;
  state.called = [];
  vi.stubEnv("ADMIN_EMAILS", "unei@example.com, Hoka@Example.com");
});
afterEach(() => vi.unstubAllEnvs());

describe("管理者のメールアドレスの読み取り", () => {
  it("カンマ区切り・前後の空白・大文字小文字を気にしない", () => {
    expect(parseAdminEmails(" A@b.com , C@D.com ,, ")).toEqual(["a@b.com", "c@d.com"]);
  });

  it("設定が空なら、誰も管理者にならない", () => {
    expect(parseAdminEmails("")).toEqual([]);
    expect(isAdminEmail("a@b.com", [])).toBe(false);
  });

  it("メールアドレスがないアカウントは管理者にならない", () => {
    expect(isAdminEmail(null, ["a@b.com"])).toBe(false);
    expect(isAdminEmail("", ["a@b.com"])).toBe(false);
  });
});

describe("GET /api/admin/stats", () => {
  it("ログインしていなければ返さない", async () => {
    const res = await GET();
    expect(res.status).toBe(401);
    expect(state.called).toEqual([]);
  });

  it("ログインしていても、管理者でなければ返さない", async () => {
    state.user = { id: "u2", email: "okyakusama@example.com" };
    const res = await GET();
    expect(res.status).toBe(403);
    expect(state.called).toEqual([]);
  });

  it("ADMIN_EMAILS が空のときは、ログイン中でも誰にも返さない", async () => {
    vi.stubEnv("ADMIN_EMAILS", "");
    state.user = ADMIN;
    expect((await GET()).status).toBe(503);
    expect(state.called).toEqual([]);
  });

  it("管理者なら人数を返す（大文字小文字は区別しない）", async () => {
    state.user = { id: "u3", email: "HOKA@example.com" };
    const res = await GET();
    expect(res.status).toBe(200);
    expect(state.called).toEqual(["admin_member_stats"]);
    expect(await res.json()).toEqual(toMemberStats(RAW));
  });

  it("キャッシュに残さない", async () => {
    state.user = ADMIN;
    expect((await GET()).headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("Secret key がなければ、集計せずに準備中として返す", async () => {
    state.user = ADMIN;
    state.adminAvailable = false;
    expect((await GET()).status).toBe(503);
  });

  it("データベースの関数がなければ、原因が分かる形で返す", async () => {
    state.user = ADMIN;
    state.rpcError = { message: "function does not exist" };
    const res = await GET();
    expect(res.status).toBe(500);
    expect(String((await res.json()).error)).toContain("20261230000000_member_stats.sql");
  });
});

describe("集計の受け取り方", () => {
  it("数でない値が来ても 0 として扱う（画面が壊れないように）", () => {
    const s = toMemberStats({ members_now: "とてもたくさん", by_status: null, daily: "x" });
    expect(s.membersNow).toBe(0);
    expect(s.byStatus).toEqual({});
    expect(s.daily).toEqual([]);
    expect(s.registeredTotal).toBe(0);
  });

  it("人数以外の項目は、受け取っても外に出さない", () => {
    const s = toMemberStats({ ...RAW, emails: ["a@b.com"], birth_dates: ["1990-01-01"] }) as unknown as Record<string, unknown>;
    expect(Object.keys(s)).not.toContain("emails");
    expect(Object.keys(s)).not.toContain("birth_dates");
    expect(JSON.stringify(s)).not.toContain("a@b.com");
  });
});
