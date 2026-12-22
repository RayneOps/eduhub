# EduHub full application on the preview branch

Use RayneOps/codex-workspace at feature/eduhub-preview. The application root is eduhub-preview. Keep the GitHub default branch unchanged. Do not publish frontend/dist or use the Pages ZIP for this architecture.

## 1. Supabase

Start with a separate Supabase project for this branch. Apply supabase/migrations/0001 through 0007 in numeric order on a fresh project. On existing projects check migration history first. Do not apply seed_demo.sql. Run supabase/pilot_sources.sql to register the 20 pilot sites with daily intervals. This file uses the HTML entry points for the Python crawler, while scripts/index_sources.py is a separate manual link collector. Existing source settings are preserved. New entries start disabled and untrusted. Inspect the registry before starting the jobs service and enable reviewed sites in Admin → Sources. Leave Women Techsters disabled until crawler permissions are clear.

Set Auth site URL to the actual frontend HTTPS origin. Allow that origin with /auth/callback, /auth/callback?next=/profile and /auth/callback?next=/update-password. Test confirmation and reset emails. Use a limited server database role for EDUHUB_DATABASE_URL with a TLS-protected Supabase transaction pooler URL. Grant schema usage and appropriate read/write access to eduhub_private.hub and eduhub_private.xp_ledger plus SELECT of published public.opportunities. Verify RLS as this role. Keep the private schema outside PostgREST. The hub currently locks and updates one shared state row per tenant. Load test before scaling.

## 2. Python API and scheduled jobs

On a Docker host with the preview branch checked out, copy backend/.env.production.example to backend/.env.production. Set the project URL and server-only service key, Gemini key for extraction, frontend URL and exact allowed origin. Never commit that file. Run from eduhub-preview:

    docker compose -f compose.services.yml config --quiet
    docker compose -f compose.services.yml up -d --build
    docker compose -f compose.services.yml exec jobs python -m app.workers.jobs_worker --check
    docker compose -f compose.services.yml logs --tail=60 jobs

Expose only the API through an HTTPS reverse proxy or Cloudflare Tunnel to 127.0.0.1:8000. Check /api/health. Keep jobs private. The scheduler runs independently of web visits, using the existing database leases, next_crawl timestamps and raw_pages processing pipeline. Verify one manual test run and the following scheduled run, then check review status, duplicates and deadlines. Keep provider spending within your own limits. A sleeping or stopped host will interrupt jobs.

## 3. Cloudflare Workers Builds

Connect GitHub to Workers Builds. Select the existing repository, production branch feature/eduhub-preview, Worker name rayneops-eduhub and root eduhub-preview/frontend. Turn off builds for other branches. Build with npm run cf:build and deploy with npm run cf:deploy. Use Node 24. Keep the generated workers.dev address for acceptance checks before attaching the custom domain. The selected branch will redeploy on every push. Pause automatic deployments before merging unverified changes into it.

Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (publishable only), NEXT_PUBLIC_API_URL (HTTPS API origin without /api) and NEXT_PUBLIC_SITE_URL in build settings and Worker runtime. Set EDUHUB_DATABASE_URL as a runtime secret only. Never add the service key to the frontend. Do not set EDUHUB_LOCAL_PREVIEW. Change site URL, Auth callbacks and API CORS to the final domain and rebuild for promotion.

## 4. Release checks

Confirm the root and sign-in load, two distinct confirmed accounts cannot see each other's private records, roles match grants, and a saved opportunity survives sign-out and sign-in. Confirm a reviewer can admit an actual crawled opportunity and a learner can see it. Confirm the learning catalogue has approved material (the production state starts empty). Check the games, profile, password reset, account removal policy, database backups and rollback path. Test CPU usage against the target plan. The static Pages content and sitemap are not automatically transferred to Next.js. Verify the public content, canonical URLs, sitemap and robots separately before opening indexing.

Assign eduhub.rayneops.dev under Worker Settings → Domains & Routes only after these checks. Leave rayneops.dev and www alone. If the subdomain is already assigned, preserve its previous configuration and plan the cutover. Roll back via a prior Worker deployment and the previous API image. Rolling back code does not restore database state.
