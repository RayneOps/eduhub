-- =====================================================================
-- TEST-ONLY RLS / privilege assertions. Run after migrations on a disposable database.
-- Each check raises an exception on failure (psql -v ON_ERROR_STOP=1 makes the run fail).
-- =====================================================================
begin;

-- fixtures (as superuser) -------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.invalid'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.invalid'),
  ('00000000-0000-0000-0000-0000000000ad', 'admin@example.invalid');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000ad';

insert into public.opportunities (id, title, slug, type, status) values
  ('10000000-0000-0000-0000-000000000001', 'Published grant', 'rls-pub', 'Grants', 'published'),
  ('10000000-0000-0000-0000-000000000002', 'Pending grant',   'rls-pend', 'Grants', 'needs_review');
insert into public.monitors (id, user_id, name) values
  ('20000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'A monitor'),
  ('20000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'B monitor');
insert into public.saved_searches (user_id, name, search_spec) values
  ('00000000-0000-0000-0000-00000000000b', 'B search', '{}');
insert into public.applications (user_id, opportunity_id) values
  ('00000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-000000000001');
insert into public.agent_tasks (user_id, title, instructions) values
  ('00000000-0000-0000-0000-00000000000b', 'B task', 'find grants for me');
insert into public.notifications (user_id, event, channel, title, body, status) values
  ('00000000-0000-0000-0000-00000000000a', 'monitor_new_matches', 'in_app', 'A note', 'x', 'sent');

-- default personal workspace was created by trigger for each new user
do $$ begin
  if (select count(*) from public.workspaces where is_default) < 3 then
    raise exception 'FAIL: default personal workspaces were not created';
  end if;
end $$;

-- as member A ---------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

do $$ begin
  if (select count(*) from public.opportunities) <> 1 then
    raise exception 'FAIL: member must see only published opportunities';
  end if;
  if exists (select 1 from public.monitors where user_id <> auth.uid()) then
    raise exception 'FAIL: member sees another user''s monitors';
  end if;
  if exists (select 1 from public.saved_searches) then raise exception 'FAIL: saved_searches leak'; end if;
  if exists (select 1 from public.applications) then raise exception 'FAIL: applications leak'; end if;
  if exists (select 1 from public.agent_tasks) then raise exception 'FAIL: agent_tasks leak'; end if;
  if (select count(*) from public.workspaces) <> 1 then raise exception 'FAIL: workspace isolation'; end if;
  if (select count(*) from public.notifications) <> 1 then raise exception 'FAIL: own notification not visible'; end if;
  if exists (select 1 from public.worker_leases) then raise exception 'FAIL: worker_leases visible'; end if;
end $$;

-- A may mark a notification read …
update public.notifications set read_at = now() where user_id = auth.uid();
-- … but may not change its delivery status (column privilege, 0005)
do $$ begin
  begin
    update public.notifications set status = 'pending';
    raise exception 'FAIL: member could change notification status';
  exception when insufficient_privilege then null;
  end;
end $$;
-- … and may not insert notifications
do $$ begin
  begin
    insert into public.notifications (user_id, event, channel, title, body)
    values (auth.uid(), 'x', 'email', 't', 'b');
    raise exception 'FAIL: member could insert a notification';
  exception when insufficient_privilege then null;
  end;
end $$;
-- A cannot write B's monitor
update public.monitors set name = 'hacked' where id = '20000000-0000-0000-0000-00000000000b';
-- A cannot promote themselves
do $$ begin
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    raise exception 'FAIL: member self-promotion succeeded';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
end $$;
-- A cannot call service-only functions
do $$ begin
  begin
    perform public.claim_agent_tasks('x', 60, 1);
    raise exception 'FAIL: member could call claim_agent_tasks';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.acquire_worker_lease('x', 'y', 10);
    raise exception 'FAIL: member could call acquire_worker_lease';
  exception when insufficient_privilege then null;
  end;
end $$;

-- as anon -------------------------------------------------------------------
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$ begin
  if exists (select 1 from public.opportunities) then raise exception 'FAIL: anon sees opportunities'; end if;
  if exists (select 1 from public.profiles) then raise exception 'FAIL: anon sees profiles'; end if;
end $$;

-- as admin ------------------------------------------------------------------
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000ad","role":"authenticated"}', true);
do $$ begin
  if (select count(*) from public.opportunities) <> 2 then raise exception 'FAIL: admin must see all opportunities'; end if;
end $$;

reset role;
do $$ begin
  if (select name from public.monitors where id = '20000000-0000-0000-0000-00000000000b') <> 'B monitor' then
    raise exception 'FAIL: cross-user monitor update was not blocked';
  end if;
end $$;

select 'RLS CHECKS PASSED' as result;
rollback;
