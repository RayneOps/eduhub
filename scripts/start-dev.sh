#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
python=backend/.venv/bin/python
[[ -x "$python" && -f frontend/node_modules/next/dist/bin/next ]] || {
  echo 'Install dependencies first. See docs/development/startup.md.' >&2
  exit 1
}
name=rayneops-eduhub-local
key=backend/storage/preview/db.key
mkdir -p backend/storage/preview
if docker container inspect "$name" >/dev/null 2>&1; then
  [[ $(docker inspect --format '{{index .Config.Labels "rayneops.eduhub.preview"}}' "$name") == yes && -s "$key" ]] || {
    echo 'Existing container does not match this preview or the local key is missing.' >&2
    exit 1
  }
  docker start "$name" >/dev/null
else
  if [[ ! -s "$key" ]]; then
    if docker volume inspect rayneops-eduhub-local-data >/dev/null 2>&1; then
      echo 'Restore the original preview db.key for this volume.' >&2
      exit 1
    fi
    "$python" -c 'import secrets; print(secrets.token_hex(32))' > "$key"
  fi
  POSTGRES_PASSWORD="$(cat "$key")" docker run -d --name "$name" \
    --label rayneops.eduhub.preview=yes -p 127.0.0.1:54982:5432 \
    -e POSTGRES_PASSWORD -e POSTGRES_DB=eduhub_preview \
    -v rayneops-eduhub-local-data:/var/lib/postgresql/data postgres:16-alpine >/dev/null
fi
ready() { docker exec "$name" pg_isready -h 127.0.0.1 -U postgres -d eduhub_preview >/dev/null; }
for i in {1..60}; do ready && break; sleep 1; done
ready || { echo 'PostgreSQL did not start' >&2; exit 1; }
docker exec -i "$name" psql -X -U postgres -d eduhub_preview -1 -v ON_ERROR_STOP=1 < supabase/migrations/0007_learning.sql
export ENVIRONMENT=development API_RUN_SCHEDULER=false SUPABASE_URL='' SUPABASE_SERVICE_ROLE_KEY=''
"$python" -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8100 &
api=$!
trap 'kill "$api" 2>/dev/null || true' EXIT
sleep 3
kill -0 "$api"
export EDUHUB_LOCAL_PREVIEW=yes NEXT_TELEMETRY_DISABLED=1
export EDUHUB_DATABASE_URL="postgresql://postgres:$(cat "$key")@127.0.0.1:54982/eduhub_preview"
export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54983
export NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_isolated_preview
export NEXT_PUBLIC_API_URL=http://127.0.0.1:54983 NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3100
cd frontend
node release/kiosk.mjs
node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3100
