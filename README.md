# RayneOps EduHub

[Startup and shutdown](docs/development/startup.md) · [Design system](docs/RAYNEOPS_DESIGN_SYSTEM.md) · [Consolidation](docs/audit/EDUHUB_CONSOLIDATION_AUDIT.md) · [Architecture](docs/architecture/README.md)

## Local EduHub preview

Follow the [fresh-clone instructions for Windows and Linux](docs/development/startup.md) to install frontend and backend dependencies and start the isolated preview. No hosted credentials are required. Open http://127.0.0.1:3100/ and select Learner, Reviewer, Admin or Guest.

## Hosted stack and foundation

**We teach the things school often leaves out.**

Learn. Think. Discover. Grow.

EduHub is a free RayneOps education initiative for learners across Africa. This branch
delivers the application foundation and existing opportunity discovery tools. Written
publishing, games and recognition remain future integrations. See the
[foundation report](docs/EDUHUB_FOUNDATION_REPORT.md) for verified scope and limitations.

## Application boundaries

- The Next.js app in `frontend` uses Supabase Auth and a shared learner profile. The six
  main destinations are Home, Learn, Play, Discover, My Growth and Profile.
- FastAPI in `backend/app` verifies bearer tokens. Its service-role client needs explicit
  ownership checks. Browser reads and writes also depend on PostgreSQL row-level security.
- Opportunity search, matching, saved searches, monitoring and application tracking remain
  available. Existing background workers share the same database. Keep one scheduler
  active and set `AGENT_INLINE_EXECUTION=false` when running the jobs worker.
- Administrative access uses `profiles.role`. Admins can grant independent contributor
  and reviewer access under Admin → Users. Neither grant changes administrative rights.

## Local setup

### 1. Database and identity

Use an isolated development Supabase project. For a fresh database apply the six SQL
files under `supabase/migrations` in numeric order, one transaction per file. Review
`supabase/seed.sql` before adding optional source definitions. Never apply the historical
fixture or the test auth stubs outside the disposable harness.

For an existing installation, compare its migration history and schema before applying
any missing files. The reviewed 0004 and 0005 repair historical overlap. The new
0006_foundation.sql adds optional preferences and editorial grants. Do not mix it with
the preliminary 0006_eduhub.sql retained on the preservation branch.

Set the development site URL and allow its `/auth/callback` return URL in Supabase Auth.
Use the same origin for PUBLIC_SITE_URL, NEXT_PUBLIC_SITE_URL and the local CORS allowlist.
Provision the first development administrator through a trusted operator after checking
the authenticated profile UUID. Keep service keys out of browser configuration.

### 2. Backend (Python 3.11+)
```bash
cd backend
python -m venv .venv && . .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
playwright install chromium
cp .env.example .env                                  # see backend/.env.example
uvicorn app.main:app --reload --port 8000             # API
python -m app.workers.jobs_worker                     # jobs worker (separate terminal)
python -m app.workers.browser_worker                  # optional: browser worker (BROWSER_WORKER_ENABLED=true)
```
Without `GEMINI_API_KEY` the API still runs. AI endpoints return `503 not_configured` and the UI says so.

### 3. Frontend
```bash
cd frontend
npm ci
cp .env.example .env.local       # NEXT_PUBLIC_* only — never secrets (the build refuses a secret key)
npm run dev
```

## Testing

| Suite | Command | Needs |
|---|---|---|
| Backend unit | `cd backend && python -m pytest` | — |
| Migrations + RLS (disposable DB) | `bash scripts/test_migrations.sh` | Docker |
| Backend integration (real code ↔ Postgres/PostgREST) | `cd backend && OPENORBIT_DB_TESTS=1 python -m pytest -m db` | the harness above running |
| Frontend | `cd frontend && npm run lint && npm run typecheck && npm test && npm run build` | — |

Remove the disposable containers with `bash scripts/test_migrations.sh --down`.

## Deployment

| Component | Image / build | Start | Health |
|---|---|---|---|
| Web | `cd frontend && npm ci && npm run build` | `npm start` | `GET /` |
| API | `docker build backend` | default `CMD` (uvicorn, `--proxy-headers`) | `GET /api/health` (Docker `HEALTHCHECK` included) |
| Jobs worker | same image | `python -m app.workers.jobs_worker` | `python -m app.workers.jobs_worker --check` |
| Browser worker | same image | `python -m app.workers.browser_worker` | `python -m app.workers.browser_worker --check` |

- Workers need always-on hosts. Serverless functions are not suitable.
- Run the browser worker on networks without routes to private ranges or cloud
  metadata. The in-process URL checks are a second layer of protection.
- Keep `WEB_CONCURRENCY=1` for the API while rate limiting is in-memory.

## Key design decisions

- **AI never does deterministic work.** Dates, eligibility, filtering, dedup, permissions and scoring are plain
  Python. AI handles classification, extraction, interpretation and conversation.
- **Never trust raw AI output.** Every response is parsed into Pydantic and business-validated before it is stored.
- **Accurate + incomplete over complete + fabricated.** Unknown stays `null`; applicant counts are never estimated.
- **Match score = alignment, not odds.** Hard eligibility blockers cap the score.
- **SSRF protection** on every fetch (backend crawlers), with redirects re-validated.
- **Service-role queries always filter by owner.** The backend bypasses RLS, so ownership is enforced in code
  and RLS is tested separately.

## Environment variables

See the templates in frontend/.env.example and backend/.env.example. `.env` files are git-ignored; only
`.env.example` templates are committed.
