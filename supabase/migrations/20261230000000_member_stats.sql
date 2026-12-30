-- わたしいろ：会員数の集計（管理画面のダッシュボード用）
-- Supabase の SQL Editor に、このファイルの中身をそのまま貼って実行する。
-- 先に 20261229000000_members.sql を実行しておくこと。
-- 方針：
--   ・残すのは「いつ・登録か退会か」だけ。だれが、は残さない（個人を特定しない）
--   ・退会すると members の行は消えてしまうので、この表がないと退会した人数が分からない
--   ・読めるのはサーバー（Secret key ＝ service_role）だけ。ブラウザからは読めない
--   ・管理画面に出すのは人数だけ。メールアドレス・生年月日・鑑定の中身は決して渡さない

-- ---------- 登録・退会の記録（個人は特定しない） ----------
create table public.member_events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('registered', 'deleted')),
  occurred_on date not null default (now() at time zone 'Asia/Tokyo')::date,
  created_at timestamptz not null default now()
);
create index member_events_idx on public.member_events (occurred_on, kind);

alter table public.member_events enable row level security;
-- ポリシーを1つも作らないので、ログイン中の人でも読めない（Secret key だけが読める）
revoke all on public.member_events from anon, authenticated;
grant select on public.member_events to service_role;

create function public.record_member_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.member_events (kind)
    values (case when tg_op = 'INSERT' then 'registered' else 'deleted' end);
  return null;
end $$;

create trigger members_event_insert after insert on public.members
  for each row execute function public.record_member_event();
create trigger members_event_delete after delete on public.members
  for each row execute function public.record_member_event();

revoke all on function public.record_member_event() from public, anon, authenticated;

-- ---------- 集計（人数だけをまとめて返す） ----------
-- 日付はすべて日本時間で数える（サーバーの時計は世界標準時のことが多いため）。
create function public.admin_member_stats() returns jsonb
language sql stable security definer set search_path = '' as $$
  with today as (select (now() at time zone 'Asia/Tokyo')::date as d),
  days as (select generate_series((select d from today) - 29, (select d from today), interval '1 day')::date as d)
  select jsonb_build_object(
    'today', (select d from today),
    'members_now', (select count(*) from public.members),
    'by_status', (
      select coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
      from (select status, count(*) as n from public.members group by status) s
    ),
    'new_today',      (select count(*) from public.members where (created_at at time zone 'Asia/Tokyo')::date = (select d from today)),
    'new_7days',      (select count(*) from public.members where (created_at at time zone 'Asia/Tokyo')::date >  (select d from today) - 7),
    'new_30days',     (select count(*) from public.members where (created_at at time zone 'Asia/Tokyo')::date >  (select d from today) - 30),
    'new_this_month', (select count(*) from public.members where (created_at at time zone 'Asia/Tokyo')::date >= date_trunc('month', (select d from today))::date),
    'registered_total', (select count(*) from public.member_events where kind = 'registered'),
    'deleted_total',    (select count(*) from public.member_events where kind = 'deleted'),
    'deleted_30days',   (select count(*) from public.member_events where kind = 'deleted' and occurred_on > (select d from today) - 30),
    'consent_active',    (select count(*) from public.consents where withdrawn_at is null),
    'consent_withdrawn', (select count(*) from public.consents where withdrawn_at is not null),
    'using_favorites', (select count(distinct member_id) from public.favorites),
    'using_history',   (select count(distinct member_id) from public.history),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'date', days.d,
        'registered', (select count(*) from public.member_events e where e.occurred_on = days.d and e.kind = 'registered'),
        'deleted',    (select count(*) from public.member_events e where e.occurred_on = days.d and e.kind = 'deleted')
      ) order by days.d), '[]'::jsonb) from days
    )
  );
$$;

revoke all on function public.admin_member_stats() from public, anon, authenticated;
grant execute on function public.admin_member_stats() to service_role;
