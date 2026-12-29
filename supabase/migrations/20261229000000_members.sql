-- わたしいろ：会員・同意・お気に入りの人・鑑定履歴（課金なしの段階）
-- Supabase の SQL Editor に、このファイルの中身をそのまま貼って実行する。
-- 方針（設計メモ_有料化.md 3-5）：
--   ・本人の行だけを読み書きできる（RLS）
--   ・会員の状態（status など）は本人には「見るだけ」。書きかえはサーバー（Secret key）だけ
--   ・お気に入り・履歴は、同意中のときだけ保存できる
--   ・退会（auth.users の削除）で、関連する行はすべて消える（on delete cascade）

-- ---------- 会員の状態（ログインした人ごとに1行） ----------
create table public.members (
  id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'registered'
    check (status in ('registered', 'active', 'past_due', 'canceled', 'expired')),
  since date,
  next_billing date,
  access_until date,
  payment_customer_id text,
  created_at timestamptz not null default now()
);

-- ---------- 保存への同意 ----------
create table public.consents (
  member_id uuid primary key references public.members(id) on delete cascade,
  agreed_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

-- ---------- お気に入りの人（同意した人だけ） ----------
create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  nickname text not null default '' check (char_length(nickname) <= 20),
  birth_date date not null check (birth_date >= '1900-01-01'),
  is_self boolean not null default false,
  created_at timestamptz not null default now()
);
create index favorites_member_idx on public.favorites (member_id, created_at);

-- ---------- 鑑定履歴（同意した人だけ） ----------
create table public.history (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  menu_id text not null check (char_length(menu_id) <= 40),
  title text not null check (char_length(title) <= 80),
  page text not null check (page ~ '^/[a-z0-9/-]{0,40}$'),
  label text not null check (char_length(label) <= 120),
  input jsonb not null check (jsonb_typeof(input) = 'object' and pg_column_size(input) <= 2000),
  read_on date not null,
  created_at timestamptz not null default now()
);
create index history_member_idx on public.history (member_id, created_at desc);

-- ---------- RLS（行ごとの読み書き制限） ----------
alter table public.members   enable row level security;
alter table public.consents  enable row level security;
alter table public.favorites enable row level security;
alter table public.history   enable row level security;

-- 同意中かどうか（ポリシーの中で使う）
create function public.has_active_consent() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.consents c
    where c.member_id = (select auth.uid()) and c.withdrawn_at is null
  );
$$;
revoke all on function public.has_active_consent() from public, anon;
grant execute on function public.has_active_consent() to authenticated;

-- 会員の状態：本人は見るだけ
create policy "members: read own" on public.members
  for select to authenticated using ((select auth.uid()) = id);

-- 同意：本人だけが読み書き
create policy "consents: read own" on public.consents
  for select to authenticated using ((select auth.uid()) = member_id);
create policy "consents: insert own" on public.consents
  for insert to authenticated with check ((select auth.uid()) = member_id);
create policy "consents: update own" on public.consents
  for update to authenticated
  using ((select auth.uid()) = member_id) with check ((select auth.uid()) = member_id);

-- お気に入り：本人だけ。追加・変更は同意中のときだけ。削除はいつでもできる
create policy "favorites: read own" on public.favorites
  for select to authenticated using ((select auth.uid()) = member_id);
create policy "favorites: insert own with consent" on public.favorites
  for insert to authenticated
  with check ((select auth.uid()) = member_id and (select public.has_active_consent()));
create policy "favorites: update own with consent" on public.favorites
  for update to authenticated
  using ((select auth.uid()) = member_id)
  with check ((select auth.uid()) = member_id and (select public.has_active_consent()));
create policy "favorites: delete own" on public.favorites
  for delete to authenticated using ((select auth.uid()) = member_id);

-- 鑑定履歴：本人だけ。追加は同意中のときだけ。削除はいつでもできる
create policy "history: read own" on public.history
  for select to authenticated using ((select auth.uid()) = member_id);
create policy "history: insert own with consent" on public.history
  for insert to authenticated
  with check ((select auth.uid()) = member_id and (select public.has_active_consent()));
create policy "history: delete own" on public.history
  for delete to authenticated using ((select auth.uid()) = member_id);

-- ---------- 件数の上限（お気に入り30件・履歴50件。超えたら古いものから消す） ----------
create function public.trim_member_rows() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'favorites' then
    delete from public.favorites where id in (
      select id from public.favorites where member_id = new.member_id
      order by created_at desc offset 30);
  else
    delete from public.history where id in (
      select id from public.history where member_id = new.member_id
      order by created_at desc offset 50);
  end if;
  return null;
end $$;

create trigger favorites_trim after insert on public.favorites
  for each row execute function public.trim_member_rows();
create trigger history_trim after insert on public.history
  for each row execute function public.trim_member_rows();

-- ---------- 同意をやめたら、お気に入りと履歴をすべて消す ----------
create function public.purge_on_consent_withdrawn() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.withdrawn_at is not null and old.withdrawn_at is null then
    delete from public.favorites where member_id = new.member_id;
    delete from public.history where member_id = new.member_id;
  end if;
  return new;
end $$;

create trigger consents_purge after update on public.consents
  for each row execute function public.purge_on_consent_withdrawn();

-- ---------- ログインした人が初めて来たら members に1行つくる ----------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.members (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 内部用の関数は、ブラウザから直接呼べないようにする
revoke all on function public.trim_member_rows() from public, anon, authenticated;
revoke all on function public.purge_on_consent_withdrawn() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ---------- テーブルの権限（Supabase の初期設定にたよらず、必要な分だけ明示する） ----------
revoke all on public.members, public.consents, public.favorites, public.history from anon, authenticated;
grant select on public.members to authenticated;
grant select, insert, update on public.consents to authenticated;
grant select, insert, update, delete on public.favorites to authenticated;
grant select, insert, delete on public.history to authenticated;
