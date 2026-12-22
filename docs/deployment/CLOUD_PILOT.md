# EduHub cloud pilot • no laptop required

This setup supersedes FULL_APP.md and PAGES.md for the cloud pilot. Use the **eduhub** Worker name throughout. Run the full Next.js application and its hourly trigger on Cloudflare. Run the FastAPI service with Dockerfile.cloud on Render. Keep accounts and data in Supabase. This is a free-tier pilot with cold starts, quotas and possible suspensions. Never put production keys in Git, chats or screenshots.

## 1. Before pushing

In Cloudflare Workers & Pages > eduhub > Settings > Build, set production branch feature/eduhub-preview, turn off other preview builds, and keep the root frontend. Do not retry the previous main build. If possible pause automatic builds until the settings below are in place. Protect staging access until acceptance. The following commands guard against deploying from an unintended branch.

    test "$WORKERS_CI_BRANCH" = "feature/eduhub-preview" && npm run cf:build
    test "$WORKERS_CI_BRANCH" = "feature/eduhub-preview" && npm run cf:deploy

Only use these commands in Cloudflare Builds. Use npm run cf:build and npm run cf:check from frontend for a local dry run. The GitHub repository is RayneOps/eduhub. Do not select the codex-workspace folder as the application root.

## 2. Existing Supabase

Open SQL Editor, run supabase/cloud/00-check.sql and inspect the results. If all fields are present, skip fresh initialization. Never rerun the full project bootstrap on an installed project. If profiles or hub is absent, check the applied migrations before proceeding. If only eduhub_web is absent, provision the restricted role separately. For a new empty database only, the fresh installation SQL in the handoff kit includes migrations, explicit grants, a dedicated Worker login and the 20 disabled pilot records. For an existing migrated database missing sources only, run supabase/pilot_sources.sql once. Verify the pooler hostname using Connect > Transaction pooler. Use a server-only connection string with TLS and the dedicated role, never the public key or project owner credentials.

    postgresql://eduhub_web.PROJECT_REF:ROLE_PASSWORD@EXACT_POOLER_HOST:6543/postgres?sslmode=verify-full

Authentication > URL Configuration: use https://eduhub.rayneops.dev as the site URL. Add the exact paths /auth/callback, /auth/callback?next=/profile and /auth/callback?next=/update-password on this origin. If testing with workers.dev add corresponding callbacks and use that actual origin in site URL and CORS until cutover. Use a project team member address until custom SMTP has been set up. After the first verified login, replace the email placeholder in 01-admin.sql with your own verified email and run it once. Sign back in to refresh the profile.

## 3. Render web service

Create a Web Service connected to RayneOps/eduhub, branch feature/eduhub-preview, Free, Docker, root directory backend, Dockerfile path ./Dockerfile.cloud, build context ., health check /api/health. Do not select a background worker or override the Docker start command. Use one process. Set the environment below in Render only. Generate a new random 64-character alphanumeric CRON_SECRET in a password manager. Keep the identical value for Cloudflare. GEMINI_API_KEY comes from Google AI Studio. Start without it if you only want raw page capture. Confirm that both configured models are available and enable cost controls before enabling AI. Use a new key if a previous key was shared.

    ENVIRONMENT=production
    SUPABASE_URL=https://PROJECT_REF.supabase.co
    SUPABASE_SERVICE_ROLE_KEY=sb_secret_REPLACE
    GEMINI_API_KEY=REPLACE
    CRON_SECRET=REPLACE
    CORS_ORIGINS=https://eduhub.rayneops.dev
    PUBLIC_SITE_URL=https://eduhub.rayneops.dev
    API_RUN_SCHEDULER=false
    SCHEDULER_ENABLED=false
    REVIEW_ALL_OPPORTUNITIES=true
    CRAWLER_TIMEOUT_SECONDS=10
    CRAWLER_MAX_RETRIES=1
    GEMINI_TIMEOUT_SECONDS=15
    GEMINI_MAX_RETRIES=1

Use the actual HTTPS onrender.com URL. Visit /api/health and inspect the JSON, including services.database.healthy and services.ai.configured. The internal APScheduler is intentionally off. A working Cloudflare Cron Trigger is required. Render sleeps after inactivity, so a first request can take around a minute. Avoid artificial keepalive requests. The light container supports static HTML crawling only. Other long-running jobs such as notifications, browser crawling and regular monitor refreshes are not scheduled by this pilot. Include only approved sites and monitor usage.

## 4. Cloudflare variables

In Settings > Build > Variables and secrets add NODE_VERSION=24 plus the four public values below. Add the same four public values in Settings > Variables and Secrets as Text. Do not append a slash to either origin. The Worker reads the API origin at runtime, and Next.js also embeds public settings during build.

    NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_REPLACE
    NEXT_PUBLIC_SITE_URL=https://eduhub.rayneops.dev
    NEXT_PUBLIC_API_URL=https://ACTUAL-RENDER-SERVICE.onrender.com

Add EDUHUB_DATABASE_URL and CRON_SECRET as encrypted Worker runtime secrets only. Never use EDUHUB_LOCAL_PREVIEW, the Supabase secret key or Gemini key here. Trigger a new build of the latest preview commit. Verify the deployment commit and the Worker trigger 17 * * * * (once each hour at minute 17 UTC). Do not add another trigger. The trigger makes one authenticated POST. Keep the shared secret out of URLs. Rotate it on both services together.

## 5. Verify crawling and deployment

Read 02-enable-pilot.sql and remove any unapproved providers before running in Supabase. It targets three exact source URLs. Every tick handles at most one enabled due static source, up to three HTML documents, plus at most two pending AI records. A 15-minute database lease prevents duplicate ticks. Extraction, verification and filtering may produce no eligible listings. Review valid candidates before publishing. Look at Cloudflare scheduled invocation logs, Render logs and 03-status.sql after a tick. 04-pause.sql pauses those sources. Disable the trigger if you also want to stop pending AI extraction.

For an immediate check from PowerShell 7, use a masked prompt. It runs a real collection cycle and can consume Gemini quota.

    $token = Read-Host 'Cron secret' -AsSecureString
    Invoke-RestMethod -Method Post -Uri 'https://ACTUAL-RENDER-SERVICE.onrender.com/api/internal/crawl' -Authentication Bearer -Token $token -TimeoutSec 240
    Remove-Variable token

Test signup, email confirmation, logout, login, progress after refresh, admin access, a reviewed listing, and a second non-admin user. Configure Worker Settings > Domains & Routes > Add > Custom domain for eduhub.rayneops.dev. Do not change the apex or www. No API DNS record is needed when using the Render URL. Enable custom SMTP in Supabase before public email signup and test password resets. Remove staging access restrictions only when the tests pass. Check search indexing separately because the standalone Pages ZIP is not deployed here.
