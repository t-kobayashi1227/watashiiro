/**
 * supabase/migrations の SQL を、メモリの中の Postgres（PGlite）で実行して、
 * 「本人の行だけ」「同意がないと保存できない」「退会で全部消える」などを確かめる。
 * Supabase の auth スキーマ（auth.users / auth.uid()）は最小限のまねをする。
 */
import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

const SQL = fs.readFileSync(path.resolve(__dirname, "../../supabase/migrations/20261229000000_members.sql"), "utf8");
const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";
let db: PGlite;

/** 指定した人としてログインした状態（authenticated）で SQL を実行する。失敗したら "ERR" */
async function as(uid: string, sql: string): Promise<unknown[] | "ERR"> {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid}', false); set role authenticated;`);
  try {
    return (await db.query(sql)).rows;
  } catch {
    return "ERR";
  } finally {
    await db.exec("reset role");
  }
}
const count = async (sql: string) => ((await db.query<{ n: number }>(sql)).rows[0].n);
const fav = (owner: string, nick = "x") => `insert into favorites (member_id, nickname, birth_date) values ('${owner}', '${nick}', '1990-01-01')`;
const hist = (owner: string, page = "/kaisei", label = "l") =>
  `insert into history (member_id, menu_id, title, page, label, input, read_on) values ('${owner}', 'm', 't', '${page}', '${label}', '{"a":"1"}', '2026-12-29')`;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin;
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);
  await db.exec(SQL);
  await db.exec("grant usage on schema public to anon, authenticated;");
  await db.exec(`insert into auth.users values ('${A}', 'a@example.com'), ('${B}', 'b@example.com');`);
}, 60_000);

describe("会員データのテーブル（RLS）", () => {
  it("ログインした人ごとに members の行ができる", async () => {
    expect(await count("select count(*)::int n from public.members")).toBe(2);
  });

  it("同意する前は、お気に入りを保存できない", async () => {
    expect(await as(A, fav(A))).toBe("ERR");
  });

  it("同意すると保存できる。ただし他人の名前では保存できない", async () => {
    expect(await as(A, `insert into consents (member_id) values ('${A}')`)).not.toBe("ERR");
    expect(await as(A, fav(A))).not.toBe("ERR");
    expect(await as(A, fav(B))).toBe("ERR");
    expect(await as(B, `insert into consents (member_id) values ('${A}')`)).toBe("ERR");
  });

  it("他人のお気に入りは見えない。未ログインでは何も見えない", async () => {
    expect(await as(B, "select * from favorites")).toEqual([]);
    await db.exec("set role anon");
    let anonSees: unknown[] = [];
    try {
      anonSees = (await db.query("select * from members")).rows;
    } catch {
      anonSees = [];
    }
    await db.exec("reset role");
    expect(anonSees).toEqual([]);
  });

  it("会員の状態（status）は、本人でも書きかえられない（課金のごまかし防止）", async () => {
    await as(A, "update members set status = 'active'");
    expect(await count("select count(*)::int n from members where status = 'active'")).toBe(0);
    expect(await as(A, "select id from members")).toHaveLength(1);
  });

  it("お気に入りは30件・履歴は50件まで（古いものから消える）", async () => {
    for (let i = 0; i < 35; i++) await as(A, fav(A, `n${i}`));
    for (let i = 0; i < 55; i++) await as(A, hist(A, "/kaisei", `l${i}`));
    expect(await as(A, "select * from favorites")).toHaveLength(30);
    expect(await as(A, "select * from history")).toHaveLength(50);
  });

  it("サイトの外のページは、履歴に保存できない", async () => {
    expect(await as(A, hist(A, "https://evil.example"))).toBe("ERR");
  });

  it("同意をやめると、お気に入りと履歴がすべて消え、その後は保存できない", async () => {
    await as(A, `update consents set withdrawn_at = now() where member_id = '${A}'`);
    expect(await count("select ((select count(*) from favorites) + (select count(*) from history))::int n")).toBe(0);
    expect(await as(A, hist(A))).toBe("ERR");
  });

  it("退会（ログイン情報の削除）で、その人の行がすべて消える", async () => {
    await as(A, `update consents set withdrawn_at = null, agreed_at = now() where member_id = '${A}'`);
    await as(A, fav(A));
    await db.exec(`delete from auth.users where id = '${A}'`);
    expect(
      await count(`select ((select count(*) from members where id = '${A}') + (select count(*) from consents where member_id = '${A}') + (select count(*) from favorites where member_id = '${A}'))::int n`)
    ).toBe(0);
  });

  it("内部用の関数は、ブラウザから呼べない", async () => {
    expect(await as(B, "select public.handle_new_user()")).toBe("ERR");
  });
});
