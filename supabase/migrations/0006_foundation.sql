-- Optional, private preferences and non-administrative editorial access.
-- New rows use the original profile UUID. No changes to profiles or auth.users.
create table if not exists public.learner_preferences (
  user_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  learning_goal text not null default '' check (char_length(learning_goal) <= 240),
  large_text boolean not null default false,
  byline text not null default '' check (char_length(byline) <= 80)
);
alter table public.learner_preferences enable row level security;
revoke all on public.learner_preferences from anon, authenticated;
grant select, insert, update, delete on public.learner_preferences to authenticated;
drop policy if exists own_preferences on public.learner_preferences;
create policy own_preferences on public.learner_preferences to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists public.editorial_grants (
  user_id uuid references public.profiles(id) on delete cascade,
  capability text check (capability in ('contributor','reviewer')),
  granted_at timestamptz not null default now(),
  granted_by uuid default auth.uid() references public.profiles(id) on delete set null,
  primary key(user_id, capability)
);
alter table public.editorial_grants enable row level security;
revoke all on public.editorial_grants from anon, authenticated;
grant select, delete on public.editorial_grants to authenticated;
grant insert (user_id,capability) on public.editorial_grants to authenticated;
drop policy if exists see_grants on public.editorial_grants;
create policy see_grants on public.editorial_grants for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists assign_grants on public.editorial_grants;
create policy assign_grants on public.editorial_grants for insert to authenticated
  with check (public.is_admin() and granted_by = auth.uid());
drop policy if exists revoke_grants on public.editorial_grants;
create policy revoke_grants on public.editorial_grants for delete to authenticated
  using (public.is_admin());

-- The same check is available to future FastAPI callers via a user-scoped RPC
-- and future author/review policies. Never trust a browser-supplied role.
create or replace function public.has_editorial_access(requested text)
returns boolean language sql stable security invoker set search_path = '' as $$
  select requested in ('reviewer','contributor') and (
    public.is_admin() or exists (
      select 1 from public.editorial_grants
      where user_id = auth.uid() and capability = requested
    )
  )
$$;
revoke all on function public.has_editorial_access(text) from public, anon;
grant execute on function public.has_editorial_access(text) to authenticated;
