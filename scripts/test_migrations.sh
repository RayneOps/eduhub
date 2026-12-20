#!/usr/bin/env bash
# Disposable migration + RLS test harness. Never touches Supabase or any remote database.
#
#   scripts/test_migrations.sh            run all scenarios, leave containers running for pytest -m db
#   scripts/test_migrations.sh --down     remove the test containers and network
#
# Containers: openorbit-testdb (postgres:16-alpine, no published database port)
#             openorbit-testrest (postgrest v12, 127.0.0.1:54330) → database openorbit_it
# Each migration file is applied with `psql -1` (one transaction per file), like the Supabase SQL editor.
set -euo pipefail
cd "$(dirname "$0")/.."

NET=openorbit-test-net
DB=openorbit-testdb
REST=openorbit-testrest
PGIMG=postgres:16-alpine
RESTIMG=postgrest/postgrest:v12.2.3
JWT_SECRET=${OPENORBIT_TEST_JWT_SECRET:-openorbit-local-test-secret-not-for-production-0123456789}
MIGRATIONS=(supabase/migrations/0001_init.sql supabase/migrations/0002_functions.sql
            supabase/migrations/0003_workspaces_agents_monitors.sql supabase/migrations/0004_search_monitors_phase2.sql
            supabase/migrations/0005_phase0_reconcile.sql supabase/migrations/0006_foundation.sql)

LABEL=rayneops.eduhub.disposable
HISTORICAL=supabase/tests/fixtures/0004_8a0ec8b.sql
owned() { [[ "$(docker inspect --format '{{ index .Config.Labels "rayneops.eduhub.disposable" }}' "$1" 2>/dev/null)" == yes ]]; }
if [[ "${1:-}" == "--down" ]]; then
  for container in "$REST" "$DB"; do if owned "$container"; then docker rm -f "$container"; fi; done
  if [[ "$(docker network inspect --format '{{ index .Labels "rayneops.eduhub.disposable" }}' "$NET" 2>/dev/null)" == yes ]]; then docker network rm "$NET"; fi
  echo "test containers removed"; exit 0
fi

psqlc() { docker exec -i -e PGOPTIONS="-c client_min_messages=warning" "$DB" psql -X -q -U postgres -v ON_ERROR_STOP=1 "$@"; }
apply() { local db=$1 file=$2; psqlc -d "$db" -1 -f - < "$file" >/dev/null; }
fresh_db() { psqlc -d postgres -c "drop database if exists $1 with (force)" -c "create database $1" >/dev/null;
             apply "$1" supabase/tests/00_supabase_stubs.sql; }
pass() { echo "  PASS  $*"; }
fail() { echo "  FAIL  $*"; exit 1; }

for file in "$HISTORICAL" "${MIGRATIONS[@]}" supabase/seed.sql supabase/tests/{00_supabase_stubs,rls_checks,foundation}.sql; do
  [[ -s "$file" ]] || fail "missing or empty $file"
done
[[ "$(git hash-object --no-filters "$HISTORICAL")" == 9c27510250bc4d4a8e3cb4c6fee1bf54614ad805 ]] || fail "unexpected historical fixture"
docker network create --label "$LABEL=yes" "$NET" >/dev/null
docker run -d --label "$LABEL=yes" --name "$DB" --network "$NET" -e POSTGRES_PASSWORD=postgres "$PGIMG" >/dev/null
for _ in $(seq 1 60); do docker exec "$DB" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break; sleep 1; done
docker exec "$DB" pg_isready -h 127.0.0.1 -U postgres || fail "database unavailable"

historical_failure() {
  local db=$1 expected=$2 result code
  shift 2
  if result=$(psqlc -d "$db" "$@" -f - < "$HISTORICAL" 2>&1); then
    fail "historical 0004 unexpectedly succeeded"
  else
    code=$?
  fi
  [[ "$code" == 3 && "$result" == *'policy "saved_searches_own" for table "saved_searches" already exists'* ]] || fail "$result"
  [[ "$(psqlc -d "$db" -At -c "select count(*) from information_schema.columns where table_schema='public' and table_name='monitors' and column_name='consecutive_failures'")" == "$expected" ]] || fail "unexpected rollback state"
}

echo "Scenario 1: original 0004 after 0003 (documents the pre-Phase-0 failure)"
fresh_db mig_original
for f in "${MIGRATIONS[@]:0:3}"; do apply mig_original "$f"; done
historical_failure mig_original 0 -1
pass "exact duplicate policy failure rolled back"

echo "Scenario 2: fresh install 0001→0006 + seed"
fresh_db mig_fresh
for f in "${MIGRATIONS[@]}"; do apply mig_fresh "$f" || fail "fresh: $f"; done
apply mig_fresh supabase/seed.sql || fail "fresh: seed.sql"
pass "fresh install applies cleanly"
for f in "${MIGRATIONS[@]:3}"; do apply mig_fresh "$f" || fail "re-run $f"; done
pass "0004 through 0006 are re-runnable (idempotent)"

echo "Scenario 3: existing database at 0003 with data → upgrade (0004 never run)"
fresh_db mig_upgrade
for f in "${MIGRATIONS[@]:0:3}"; do apply mig_upgrade "$f"; done
psqlc -d mig_upgrade >/dev/null <<'SQL'
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000c1', 'legacy@example.invalid');
insert into public.saved_searches (user_id, name, search_spec) values ('00000000-0000-0000-0000-0000000000c1', 'legacy', '{"keywords":["ai"]}');
insert into public.monitors (user_id, name, search_spec) values ('00000000-0000-0000-0000-0000000000c1', 'legacy mon', '{}');
insert into public.agent_tasks (user_id, title, instructions, status) values ('00000000-0000-0000-0000-0000000000c1', 't', 'find grants', 'failed');
insert into public.notifications (user_id, event, channel, title, body) values ('00000000-0000-0000-0000-0000000000c1', 'new_match', 'in_app', 't', 'b');
SQL
for f in "${MIGRATIONS[@]:3}"; do apply mig_upgrade "$f" || fail "upgrade: $f"; done
counts=$(psqlc -d mig_upgrade -At -c "select (select count(*) from saved_searches where search_spec ? 'keywords')||','||(select count(*) from monitors where consecutive_failures=0)||','||(select count(*) from agent_tasks where attempts=0)||','||(select count(*) from notifications where metadata='{}')")
[[ "$counts" == "1,1,1,1" ]] && pass "upgrade preserves existing rows ($counts)" || fail "upgrade data check got $counts"

echo "Scenario 4: partially-applied original 0004 (stop at first error without transaction) → recover"
fresh_db mig_partial
for f in "${MIGRATIONS[@]:0:3}"; do apply mig_partial "$f"; done
historical_failure mig_partial 1
for f in "${MIGRATIONS[@]:3}"; do apply mig_partial "$f" || fail "partial recovery: $f"; done
pass "partial 0004 state recovers with guarded 0004 + 0005"

echo "Scenario 5: RLS and privilege checks (fresh install)"
out=$(psqlc -d mig_fresh -At -f - < supabase/tests/rls_checks.sql) || fail "RLS checks"
echo "$out" | grep -q "RLS CHECKS PASSED" && pass "RLS / privilege checks" || fail "RLS output: $out"

psqlc -d mig_fresh <<'SQL'
set role service_role;
do $$ begin
  if not public.acquire_worker_lease('test','a',60) or public.acquire_worker_lease('test','b',60) then
    raise exception 'exclusive lease failed';
  end if;
  perform public.release_worker_lease('test','a');
  if not public.acquire_worker_lease('test','b',60) then raise exception 'lease not released'; end if;
end $$;
SQL
pass "lease exclusion and release"

psqlc -d mig_fresh -f - < supabase/tests/foundation.sql
pass "preferences, editorial access, isolation and revocation"

echo "Preparing integration database openorbit_it + PostgREST"
fresh_db openorbit_it
for f in "${MIGRATIONS[@]}"; do apply openorbit_it "$f"; done
docker run -d --label "$LABEL=yes" --name "$REST" --network "$NET" -p 127.0.0.1:54330:3000 \
  -e PGRST_DB_URI="postgres://authenticator:authenticator@$DB:5432/openorbit_it" \
  -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET="$JWT_SECRET" \
  -e PGRST_DB_CHANNEL_ENABLED=true "$RESTIMG" >/dev/null
for _ in $(seq 1 30); do curl -fs --max-time 3 "http://127.0.0.1:54330/profiles?select=id&limit=0" >/dev/null 2>&1 && break; sleep 1; done
curl -fs --max-time 3 "http://127.0.0.1:54330/profiles?select=id&limit=0" >/dev/null && pass "PostgREST ready on http://127.0.0.1:54330" || fail "PostgREST not ready"
echo
echo "All migration scenarios passed. Run integration tests with:"
echo "  cd backend && OPENORBIT_DB_TESTS=1 .venv/Scripts/python -m pytest -m db"
