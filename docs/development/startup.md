# EduHub development preview

Use Git, Node.js 22 LTS with npm 10, Python 3.12 with pip and venv, and Docker Engine 24+ running Linux containers (Docker Desktop on Windows). Use Windows PowerShell 5.1+ or Linux Bash 4+. On Linux install the Python venv package if your distribution splits it out. Start Docker and check that docker info works for your user. Reserve loopback ports 3100, 8100 and 54982. Leave 54983 unused.

```sh
git clone --single-branch --branch feature/eduhub-preview https://github.com/RayneOps/eduhub.git
cd eduhub
npm ci --prefix frontend
```

## Windows PowerShell

```powershell
py -3.12 -m venv backend/.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-dev.ps1
```

## Linux Bash

```bash
python3.12 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
bash scripts/start-dev.sh
```

## What starts

Run the platform launcher from the repository root on subsequent starts. Use one checkout per Docker host. The scripts create or reuse the labelled rayneops-eduhub-local PostgreSQL 16 container, generate a local password under backend/storage/preview/db.key and persist the database in rayneops-eduhub-local-data. Retain the key with its volume. They apply [0007](../../supabase/migrations/0007_learning.sql) to eduhub_preview on 127.0.0.1:54982. Sample accounts and lessons come from the hub fixtures on first use. No SQL seed import or hosted migrations are needed.

FastAPI runs via `python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8100` using the virtual environment. [API docs](http://127.0.0.1:8100/docs) are available. The scheduler is disabled. Next.js runs from frontend with `node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3100` after the launcher sets the preview environment. Use the launcher for both services so these commands inherit the correct settings.

## Configuration and accounts

No .env files or production credentials are required. The launchers set EDUHUB_LOCAL_PREVIEW=yes and derive the server-only EDUHUB_DATABASE_URL from the local key. NEXT_PUBLIC_SITE_URL uses port 3100. The public Supabase and API URLs deliberately use an inactive loopback endpoint on 54983 with a placeholder anonymous key. The preview uses /api/hub and local examples. Hosted login, external discovery jobs and email require separate configuration. The [backend template](../../backend/.env.example) and [frontend template](../../frontend/.env.example) describe those optional settings. Keep private keys out of NEXT_PUBLIC variables and Git.

Visit [EduHub](http://127.0.0.1:3100/). Select Learner for sample progress, Reviewer for submissions, Admin for administration or Guest for the landing page. No password is needed. Use sample data only. Accounts share the local database and game saves also use browser storage. Never expose the preview to the network.

## Shutdown

Use Ctrl+C in the launch terminal. For a hidden Windows session use `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\stop-dev.ps1`. Stop the database separately with `docker stop rayneops-eduhub-local`. Restart using the same launcher.
