-- Run only after confirming your own email and signing in once.
-- Replace the placeholder with your verified owner email. Run as postgres in Supabase SQL Editor.
do $admin$
declare owner_email text := 'REPLACE_WITH_VERIFIED_EMAIL';
begin
  if owner_email = 'REPLACE_WITH_VERIFIED_EMAIL' then raise exception 'Set your owner email first'; end if;
  update public.profiles p set role='admin' from auth.users u
   where p.id=u.id and lower(u.email)=lower(owner_email) and u.email_confirmed_at is not null;
  if not found then raise exception 'Confirmed owner profile missing'; end if;
end $admin$;
select name,base_url,enabled,trusted,next_crawl from public.sources order by name;
-- Activate only the sources you have reviewed, in Admin > Sources.
-- To verify the scheduler later, run the SELECT below separately.
-- select name,status,last_crawled,next_crawl,last_error from public.sources where enabled;
