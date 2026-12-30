/**
 * 会員数の集計（supabase/migrations/20261230000000_member_stats.sql）を、
 * メモリの中の Postgres（PGlite）で動かして確かめる。
 * ・登録と退会が記録に残ること（退会すると members の行は消えるため）
 * ・集計の数が合うこと
 * ・記録と集計が、ログイン中の人からは読めない／呼べないこと
 */
import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { toMemberStats } from "@/lib/admin/stats";

const sql = (name: string) => fs.readFileSync(path.resolve(__dirname, "../../supabase/migrations", name), "utf8");
const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";
const C = "33333333-3333-3333-3333-333333333333";
let db: PGlite;

/** その人としてログインした状態で実行する。失敗したら "ERR" */
async function as(uid: string, query: string): Promise<unknown[] | "ERR"> {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid}', false); set role authenticated;`);
  try {
    return (await db.query(query)).rows;
  } catch {
    return "ERR";
  } finally {
    await db.exec("reset role");
  }
}

/** 管理画面が受け取るのと同じ形で集計を取り出す（Secret key ＝ service_role のふるまい） */
async function stats() {
  await db.exec("set role service_role");
  const rows = await db.query<{ admin_member_stats: unknown }>("select public.admin_member_stats()");
  await db.exec("reset role");
  return toMemberStats(rows.rows[0].admin_member_stats);
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin;
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  await db.exec(sql("20261229000000_members.sql"));
  await db.exec(sql("20261230000000_member_stats.sql"));
  await db.exec("grant usage on schema public to anon, authenticated, service_role;");
  await db.exec(`insert into auth.users values ('${A}', 'a@example.com'), ('${B}', 'b@example.com'), ('${C}', 'c@example.com');`);
}, 60_000);

describe("会員数の集計", () => {
  it("登録した人数を数えられる", async () => {
    const s = await stats();
    expect(s.membersNow).toBe(3);
    expect(s.registeredTotal).toBe(3);
    expect(s.newToday).toBe(3);
    expect(s.newThisMonth).toBe(3);
    expect(s.deletedTotal).toBe(0);
    expect(s.byStatus.registered).toBe(3);
  });

  it("状態の内訳を数えられる", async () => {
    await db.exec(`update public.members set status = 'active' where id = '${A}'`);
    const s = await stats();
    expect(s.byStatus.active).toBe(1);
    expect(s.byStatus.registered).toBe(2);
    expect(s.membersNow).toBe(3);
  });

  it("保存に同意した人と、使っている人を数えられる", async () => {
    await as(A, `insert into consents (member_id) values ('${A}')`);
    await as(B, `insert into consents (member_id) values ('${B}')`);
    await as(A, `insert into favorites (member_id, nickname, birth_date) values ('${A}', 'x', '1990-01-01')`);
    await as(A, `insert into favorites (member_id, nickname, birth_date) values ('${A}', 'y', '1990-01-02')`);
    const s = await stats();
    expect(s.consentActive).toBe(2);
    expect(s.consentWithdrawn).toBe(0);
    /* 同じ人が2件登録しても「使っている人」は1人 */
    expect(s.usingFavorites).toBe(1);
    expect(s.usingHistory).toBe(0);

    await as(B, `update consents set withdrawn_at = now() where member_id = '${B}'`);
    expect((await stats()).consentWithdrawn).toBe(1);
  });

  it("退会すると、いまの会員数は減るが、退会した人数として記録が残る", async () => {
    await db.exec(`delete from auth.users where id = '${C}'`);
    const s = await stats();
    expect(s.membersNow).toBe(2);
    expect(s.deletedTotal).toBe(1);
    expect(s.deleted30days).toBe(1);
    /* のべ登録数は減らない */
    expect(s.registeredTotal).toBe(3);
  });

  it("直近30日の増減を、日ごとに30日分返す", async () => {
    const s = await stats();
    expect(s.daily).toHaveLength(30);
    const last = s.daily[s.daily.length - 1];
    expect(last.date).toBe(s.today);
    expect(last.registered).toBe(3);
    expect(last.deleted).toBe(1);
    expect(s.daily.reduce((n, d) => n + d.registered, 0)).toBe(3);
  });

  it("登録・退会の記録は、ログイン中の人からは読めない", async () => {
    expect(await as(A, "select * from public.member_events")).toBe("ERR");
  });

  it("集計は、ログイン中の人からは呼べない", async () => {
    expect(await as(A, "select public.admin_member_stats()")).toBe("ERR");
    expect(await as(A, "select public.record_member_event()")).toBe("ERR");
  });

  it("記録に残すのは日付と種類だけで、だれかは分からない", async () => {
    await db.exec("set role service_role");
    const cols = await db.query<{ column_name: string }>(
      "select column_name from information_schema.columns where table_schema = 'public' and table_name = 'member_events'",
    );
    await db.exec("reset role");
    expect(cols.rows.map((r) => r.column_name).sort()).toEqual(["created_at", "id", "kind", "occurred_on"]);
  });
});
