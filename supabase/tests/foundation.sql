-- Test-only, inside the disposable harness. All accounts are synthetic.
begin;
insert into auth.users (id,email) values
 ('10000000-0000-0000-0000-000000000001','learner@example.invalid'),
 ('10000000-0000-0000-0000-000000000002','reviewer@example.invalid'),
 ('10000000-0000-0000-0000-000000000003','admin@example.invalid');
update public.profiles set role='admin' where id='10000000-0000-0000-0000-000000000003';
set local role authenticated;
set local request.jwt.claims='{"sub":"10000000-0000-0000-0000-000000000001","role":"authenticated"}';
insert into public.learner_preferences(learning_goal) values ('Read');
update public.learner_preferences set large_text=true;
do $$ begin
  if (select count(*) from public.learner_preferences where large_text) <> 1 then
    raise exception 'preference update failed';
  end if;
  begin
    insert into public.editorial_grants(user_id,capability) values(auth.uid(),'reviewer');
    raise exception 'self-assignment allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.learner_preferences set user_id='10000000-0000-0000-0000-000000000002';
    raise exception 'owner change allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
set local request.jwt.claims='{"sub":"10000000-0000-0000-0000-000000000003","role":"authenticated"}';
insert into public.editorial_grants(user_id,capability) values
 ('10000000-0000-0000-0000-000000000001','contributor'),
 ('10000000-0000-0000-0000-000000000002','reviewer');
set local request.jwt.claims='{"sub":"10000000-0000-0000-0000-000000000002","role":"authenticated"}';
do $$ begin
  if exists(select from public.learner_preferences) or public.is_admin()
     or not public.has_editorial_access('reviewer') or public.has_editorial_access('contributor')
     or (select count(*) from public.editorial_grants) <> 1 then
    raise exception 'reviewer isolation failed';
  end if;
  delete from public.editorial_grants;
  if found then raise exception 'reviewer changed grants'; end if;
end $$;
set local request.jwt.claims='{"sub":"10000000-0000-0000-0000-000000000001","role":"authenticated"}';
do $$ begin
  if not public.has_editorial_access('contributor') or public.has_editorial_access('reviewer')
     or public.is_admin() then raise exception 'contributor boundaries failed'; end if;
end $$;
set local request.jwt.claims='{"sub":"10000000-0000-0000-0000-000000000003","role":"authenticated"}';
delete from public.editorial_grants where capability='reviewer';
set local request.jwt.claims='{"sub":"10000000-0000-0000-0000-000000000002","role":"authenticated"}';
do $$ begin
  if public.has_editorial_access('reviewer') then raise exception 'revocation failed'; end if;
end $$;
rollback;
