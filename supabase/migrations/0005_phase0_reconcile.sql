-- =====================================================================
-- OpenOrbit Phase 0: schema reconciliation (forward-only, idempotent).
-- Run after 0001–0004. Safe to re-run. Safe on databases where 0004 never ran,
-- ran partially, or was hand-patched.
--
-- Canonical decisions (backend code was changed to match these):
--   agent_task_steps   → action (step name) + output jsonb {"summary": …}   (0003 shape)
--   saved_searches     → search_spec jsonb                                   (0003 shape)
--   monitor_matches    → first_seen_at / last_seen_at, unique(monitor,opp)   (0003 shape)
--   notifications      → event / channel / dedupe_key / status / read_at     (0001 shape)
--                        + link, metadata (added here)
--   opportunities      → no nationality_requirements / residency_requirements columns;
--                        nationality & residency filters use eligible_countries/continents.
-- New:
--   agent_tasks durable-execution columns (lease, attempts, cancel_requested)
--   worker_leases + acquire/release functions (single scheduler instance)
--   claim_agent_tasks() (FOR UPDATE SKIP LOCKED, expired-lease recovery)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Columns 0004 should have added (repeat idempotently in case 0004 never ran)
-- ---------------------------------------------------------------------
alter table public.monitors
  add column if not exists consecutive_failures int not null default 0,
  add column if not exists pause_reason         text,
  add column if not exists last_results_count   int not null default 0;

alter table public.monitor_runs
  add column if not exists results_found int not null default 0;

alter table public.agent_tasks
  add column if not exists metadata jsonb not null default '{}';

alter table public.memory_records
  add column if not exists source_task_id uuid references public.agent_tasks(id) on delete set null;

do $$ begin
  alter type public.memory_kind add value if not exists 'eligibility_result';
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------
-- 2. saved_searches: canonical column is search_spec
--    (an environment that somehow got 0004's shape has "spec" instead)
-- ---------------------------------------------------------------------
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='saved_searches' and column_name='spec')
     and not exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='saved_searches' and column_name='search_spec') then
    alter table public.saved_searches rename column spec to search_spec;
  end if;
end $$;

alter table public.saved_searches
  add column if not exists search_spec  jsonb not null default '{}',
  add column if not exists instructions text,
  add column if not exists last_run_at  timestamptz,
  add column if not exists result_count int,
  add column if not exists monitor_id   uuid references public.monitors(id) on delete set null;

-- ---------------------------------------------------------------------
-- 3. notifications: one canonical shape (0001) + link/metadata
-- ---------------------------------------------------------------------
alter table public.notifications
  add column if not exists link     text,
  add column if not exists metadata jsonb not null default '{}';

create index if not exists notifications_user_unread_idx
  on public.notifications(user_id, read_at, created_at desc);

-- 0004's "notifications_own" (FOR ALL) let users insert or re-queue their own rows.
-- Keep 0001's read + mark-read policies, add delete, and restrict updatable columns.
drop policy if exists "notifications_own" on public.notifications;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='notifications'
                 and policyname='notifications: own delete') then
    create policy "notifications: own delete" on public.notifications for delete using (user_id = auth.uid());
  end if;
end $$;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke insert, update on public.notifications from authenticated;
    grant update (read_at) on public.notifications to authenticated;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 4. agent_tasks: durable execution
-- ---------------------------------------------------------------------
alter table public.agent_tasks
  add column if not exists cancel_requested boolean not null default false,
  add column if not exists claimed_by       text,
  add column if not exists lease_expires_at timestamptz,
  add column if not exists attempts         int not null default 0,
  add column if not exists max_attempts     int not null default 3;

create index if not exists agent_tasks_claim_idx
  on public.agent_tasks(status, queued_at) where status in ('queued', 'planning', 'running');

-- Atomically claim up to max_n runnable tasks for one worker.
-- Also recovers tasks whose worker died (expired lease) by re-queueing them, or failing them once
-- max_attempts is reached.
create or replace function public.claim_agent_tasks(holder text, lease_seconds int default 300, max_n int default 1)
returns setof public.agent_tasks
language plpgsql security definer set search_path = public as $$
begin
  -- restart recovery
  update public.agent_tasks
     set status = case when attempts >= max_attempts then 'failed'::agent_task_status else 'queued'::agent_task_status end,
         error = case when attempts >= max_attempts then 'Worker lease expired too many times' else error end,
         completed_at = case when attempts >= max_attempts then now() else completed_at end,
         claimed_by = null, lease_expires_at = null
   where status in ('planning', 'running')
     and lease_expires_at is not null and lease_expires_at < now();

  return query
  update public.agent_tasks t
     set claimed_by = holder,
         lease_expires_at = now() + make_interval(secs => lease_seconds),
         attempts = t.attempts + 1
   where t.id in (
     select id from public.agent_tasks
      where status = 'queued' and not cancel_requested
      order by queued_at
      for update skip locked
      limit max_n)
  returning t.*;
end $$;

-- Claim one specific task (used for inline execution right after creation). Returns the row or nothing.
create or replace function public.claim_agent_task(task_id uuid, holder text, lease_seconds int default 300)
returns setof public.agent_tasks
language sql security definer set search_path = public as $$
  update public.agent_tasks t
     set claimed_by = holder,
         lease_expires_at = now() + make_interval(secs => lease_seconds),
         attempts = t.attempts + 1
   where t.id = task_id and t.status = 'queued' and not t.cancel_requested
     and (t.claimed_by is null or t.lease_expires_at < now())
  returning t.*;
$$;

create or replace function public.renew_agent_task_lease(task_id uuid, holder text, lease_seconds int default 300)
returns boolean
language sql security definer set search_path = public as $$
  with u as (
    update public.agent_tasks set lease_expires_at = now() + make_interval(secs => lease_seconds)
     where id = task_id and claimed_by = holder
    returning 1)
  select exists (select 1 from u);
$$;

-- ---------------------------------------------------------------------
-- 5. worker leases (exactly-one scheduler across processes/instances)
-- ---------------------------------------------------------------------
create table if not exists public.worker_leases (
  name        text primary key,
  holder      text not null,
  expires_at  timestamptz not null,
  updated_at  timestamptz not null default now()
);
alter table public.worker_leases enable row level security;  -- no policies: service role only

create or replace function public.acquire_worker_lease(lease_name text, holder text, ttl_seconds int default 60)
returns boolean
language plpgsql security definer set search_path = public as $$
declare got boolean;
begin
  insert into public.worker_leases(name, holder, expires_at)
  values (lease_name, holder, now() + make_interval(secs => ttl_seconds))
  on conflict (name) do update
     set holder = excluded.holder, expires_at = excluded.expires_at, updated_at = now()
   where public.worker_leases.holder = excluded.holder or public.worker_leases.expires_at < now()
  returning true into got;
  return coalesce(got, false);
end $$;

create or replace function public.release_worker_lease(lease_name text, holder text)
returns void
language sql security definer set search_path = public as $$
  delete from public.worker_leases where name = lease_name and worker_leases.holder = release_worker_lease.holder;
$$;

-- Service-role only.
revoke execute on function public.claim_agent_tasks(text, int, int) from public;
revoke execute on function public.claim_agent_task(uuid, text, int) from public;
revoke execute on function public.renew_agent_task_lease(uuid, text, int) from public;
revoke execute on function public.acquire_worker_lease(text, text, int) from public;
revoke execute on function public.release_worker_lease(text, text) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke execute on function public.claim_agent_tasks(text, int, int) from anon, authenticated;
    revoke execute on function public.claim_agent_task(uuid, text, int) from anon, authenticated;
    revoke execute on function public.renew_agent_task_lease(uuid, text, int) from anon, authenticated;
    revoke execute on function public.acquire_worker_lease(text, text, int) from anon, authenticated;
    revoke execute on function public.release_worker_lease(text, text) from anon, authenticated;
  end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.claim_agent_tasks(text, int, int) to service_role;
    grant execute on function public.claim_agent_task(uuid, text, int) to service_role;
    grant execute on function public.renew_agent_task_lease(uuid, text, int) to service_role;
    grant execute on function public.acquire_worker_lease(text, text, int) to service_role;
    grant execute on function public.release_worker_lease(text, text) to service_role;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 6. Workspace RLS: 0003's policies on workspaces and workspace_members reference each other,
--    which makes every authenticated read fail with "infinite recursion detected in policy".
--    Membership/ownership checks go through SECURITY DEFINER helpers (they bypass RLS internally).
-- ---------------------------------------------------------------------
create or replace function public.is_workspace_member(ws uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.workspace_members m where m.workspace_id = ws and m.user_id = auth.uid());
$$;
create or replace function public.owns_workspace(ws uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.workspaces w where w.id = ws and w.owner_id = auth.uid());
$$;

drop policy if exists "workspace_select" on public.workspaces;
create policy "workspace_select" on public.workspaces for select
  using (owner_id = auth.uid() or public.is_workspace_member(id));

drop policy if exists "workspace_members_select" on public.workspace_members;
create policy "workspace_members_select" on public.workspace_members for select
  using (user_id = auth.uid() or public.owns_workspace(workspace_id));

-- ---------------------------------------------------------------------
-- 7. Workspaces created before 0003 had no default personal workspace.
-- ---------------------------------------------------------------------
insert into public.workspaces (owner_id, kind, name, profile_id, is_default)
select p.id, 'personal', coalesce(p.full_name, 'Personal'), p.id, true
  from public.profiles p
 where not exists (select 1 from public.workspaces w where w.owner_id = p.id and w.is_default);

-- Notify PostgREST to reload its schema cache (no-op elsewhere).
notify pgrst, 'reload schema';
