#!/usr/bin/env node
/**
 * 管理画面（/admin）のパスワードを発行・変更する、開発者がこのパソコンで実行するツール。
 * Secret key で Supabase の認証（auth.users）を直接操作する。
 * パスワードはどこにも保存されない（この端末のメモリを通って、そのまま Supabase に渡るだけ）。
 * ・該当のメールアドレスのアカウントがまだなければ、確認済み・パスワードつきで新しく作る
 * ・すでにあれば（マイページのメールリンクで登録ずみの場合も含む）、パスワードだけ変更する
 *
 * 使い方：
 *   node --env-file=.env.local scripts/set-admin-password.mjs 管理者のメールアドレス
 */
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const secret = process.env.SUPABASE_SECRET_KEY ?? "";
const email = (process.argv[2] ?? "").trim();

function fail(message) {
  console.error(message);
  process.exit(1);
}

const usage = "使い方：node --env-file=.env.local scripts/set-admin-password.mjs 管理者のメールアドレス";

if (!url || !secret) {
  fail(`NEXT_PUBLIC_SUPABASE_URL と SUPABASE_SECRET_KEY が必要です（.env.local を --env-file で読み込んでください）。\n${usage}`);
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  fail(usage);
}

/** 入力した文字を画面に出さずに1行読む（パスワード用） */
function askHidden(promptText) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    process.stdout.write(promptText);
    rl._writeToOutput = () => {};
    rl.question("", (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const password = await askHidden("新しいパスワード（8文字以上）： ");
if (password.length < 8) fail("パスワードは8文字以上にしてください。");
const confirm = await askHidden("もう一度入力してください： ");
if (password !== confirm) fail("入力が一致しませんでした。もう一度やりなおしてください。");

const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

/* すでにあるアカウントか探す（ページングしながら email で照合） */
let userId = null;
for (let page = 1; ; page++) {
  const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
  if (error) fail(`ユーザーの一覧を取得できませんでした：${error.message}`);
  const hit = data.users.find((u) => (u.email ?? "").toLowerCase() === email.toLowerCase());
  if (hit) {
    userId = hit.id;
    break;
  }
  if (data.users.length < 200) break;
}

if (userId) {
  const { error } = await admin.auth.admin.updateUserById(userId, { password });
  if (error) fail(`パスワードを変更できませんでした：${error.message}`);
  console.log(`${email} のパスワードを変更しました。`);
} else {
  const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) fail(`アカウントを作成できませんでした：${error.message}`);
  console.log(`${email} のアカウントを、パスワードつきで新しく作りました。`);
}

console.log("「.env.local」の ADMIN_EMAILS にこのメールアドレスが入っているか、確認してください。");
