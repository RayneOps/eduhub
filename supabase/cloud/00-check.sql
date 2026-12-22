-- Run this first. Read-only. Missing relations mean the setup is incomplete.
select to_regclass('public.profiles') as profiles,
       to_regclass('public.sources') as sources,
       to_regclass('public.opportunities') as opportunities,
       to_regclass('public.raw_pages') as raw_pages,
       to_regclass('public.worker_leases') as worker_leases,
       to_regclass('public.learner_preferences') as learner_preferences,
       to_regclass('eduhub_private.hub') as hub,
       to_regclass('eduhub_private.xp_ledger') as xp_ledger,
       to_regrole('eduhub_web') as worker_role;
