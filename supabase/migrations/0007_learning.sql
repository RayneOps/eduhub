-- The Next server is the sole writer. Never expose this namespace through PostgREST.
create schema if not exists eduhub_private;
revoke all on schema eduhub_private from public;
create table if not exists eduhub_private.hub (
  name text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists eduhub_private.xp_ledger (
  tenant text not null,
  learner text not null,
  event_id text not null,
  reason text not null,
  amount integer not null check (amount between 0 and 10000),
  earned_at timestamptz not null default now(),
  primary key (tenant, learner, event_id)
);
revoke all on all tables in schema eduhub_private from public;
