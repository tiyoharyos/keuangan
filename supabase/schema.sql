create table public.transactions (
  id bigint generated always as identity primary key,
  client_id uuid not null default gen_random_uuid() unique,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null check (type in ('income','expense')),
  amount bigint not null check (amount > 0),
  category text not null check (char_length(category) between 1 and 40),
  note text not null default '' check (char_length(note) <= 200),
  date date not null,
  created_at timestamptz not null default now()
);
create index on public.transactions (user_id, date desc);
alter table public.transactions enable row level security;
revoke all on public.transactions from anon;
grant select, insert, update, delete on public.transactions to authenticated;
create policy "read own" on public.transactions for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own" on public.transactions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "delete own" on public.transactions for delete to authenticated using ((select auth.uid()) = user_id);
create policy "update own" on public.transactions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table if not exists public.budgets (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  category text not null check (char_length(category) between 1 and 40),
  amount bigint not null check (amount > 0),
  primary key (user_id, category)
);
alter table public.budgets enable row level security;
revoke all on public.budgets from anon, authenticated;
grant select, insert, update, delete on public.budgets to authenticated;
create policy "own budgets" on public.budgets for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.balance() returns bigint language sql stable security invoker set search_path = '' as $$
  select coalesce(sum(case when type = 'income' then amount else -amount end), 0)::bigint from public.transactions where user_id = (select auth.uid())
$$;
revoke execute on function public.balance() from public, anon;
grant execute on function public.balance() to authenticated;
