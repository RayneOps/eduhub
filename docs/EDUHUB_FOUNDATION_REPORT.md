# RayneOps EduHub foundation report

20 December 2026 · Local review · No publication or deployment

## Recommendation

Review the foundation locally. Hold production rollout and the next feature phase. The database and application have been tested with disposable services and synthetic identities. They have not been tested with a hosted project, real email links or live provider credentials.

## Branches and preservation

| Repository | Local branch / commit | What is preserved |
|---|---|---|
| RayneOps/eduhub | main and fetched origin/main at a555ef1 | Original product history in the sole OpenOrbit checkout. No merge into main. |
| RayneOps/eduhub | integration/eduhub at cf7e07f | Preliminary audit documents, early ignore changes and recovered SQL. The technical reference is the existing local EDUHUB_CONSOLIDATION_AUDIT.md. |
| RayneOps/eduhub | preserve/eduhub-preliminary at 5e7008d | Separate child of cf7e07f. Saves the original package.json and lockfile edits for Playwright and Prettier, frontend/edu-check.sql and supabase/migrations/0006_eduhub.sql. None of these drafts was merged. |
| RayneOps/eduhub | foundation/eduhub based on a555ef1 | 5af5b43 restores the database and harness. 4ef4346 adds test isolation, lint and CI. 3971835 adds preferences, editorial permissions and admin revocation checks. a7c5265 covers the shared application. The following documentation commit records this report. |
| RayneOps/rayneops-platform | preservation/academy-studio at 38ea9b34b046e3445fb0784063a18c7ad9af38f4 | Isolated worktree in %TEMP%/rayneops-studio-preservation, based on fetched remote main 9f8965a. No merge of the unrelated local company history. |

**Studio review gate.** The preservation commit adds only the 99 tracked files of RayneOps Academy Studio from parent commit 2043c34. The original source and preserved Git trees both resolve to 1a78c66fe89edba3224f620c9ec69c6970b519bf. The original remote README blob remains 2f691b6b9311cd0b2b61d53aa32ec60bedcd37fb. Local path comparison returned zero differences. Gitleaks reported no findings. Additional configuration matches were variable substitutions and empty examples. No generated dependency tree or real environment file was added. This is a historical archive of the retired project, with no runtime link to EduHub.

The parent branch is **local only**. Review the manifest and repository visibility before authorising any publication. Verify the accepted remote tree and an independent restore before considering local removal. The original company checkout, its unrelated edits, Novr Academy and the cloud game repository were left alone.

**No project folders deleted.** Education Website, Game Hub and LMS were empty at audit. Recheck hidden entries and links before any separately approved cleanup. Studio remains in place. No deletion of the audit, saved drafts, historical SQL, ignored INDEX.HTML, Telegram Bots or other private files is authorised by this report. Inspect any such material separately. Temporary disposable test containers are distinct from source preservation.

## Database repair and verification

- Restored the five reviewed files byte-for-byte in Git relative to cf7e07f. Historical 0001–0003 are unchanged from 8a0ec8b. Corrected 0004 guards duplicate policies and legacy columns. Recovered 0005 reconciles search, monitor, notification and worker contracts.
- Versioned the reviewed seed and local-only SQL tests. The demo seed remains excluded. LF checkout rules keep the historical fixture hash stable on Windows. The harness checks every input before Docker startup.
- scripts/test_migrations.sh checks supabase/tests/fixtures/0004_8a0ec8b.sql against blob 9c27510250bc4d4a8e3cb4c6fee1bf54614ad805. Negative runs with the file absent and replaced both exited 1. The expected historical failure requires psql exit 3, the exact duplicate saved_searches_own policy error and the correct rolled-back or partially applied column state. A Git lookup failure cannot pass as a database test.
- PostgreSQL 16 Alpine and PostgREST v12.2.3 ran locally. PostgreSQL had no published host port. Only the REST test endpoint was bound to loopback. The harness labels disposable resources, verifies database and REST readiness and limits teardown by ownership label. Integration setup checks the container label before resetting synthetic records.
- Both the restored baseline and the extended schema passed fresh creation, seed, populated upgrade from 0003, recovery after partial historical 0004, re-execution of the forward repairs, RLS checks and exclusive worker lease acquisition and release. The upgrade assertions preserved one row each for saved searches, monitors, agent tasks and notifications. No production schema, account or data was queried or changed.
- New 0006_foundation.sql is independent of the preserved draft. It adds learner_preferences and editorial_grants plus a caller-scoped has_editorial_access function. No role enum replacement, auth-user import, profile rewrite or course/game data. Tests verified own settings, rejected owner changes and self-grants, isolated reviewer and contributor capabilities, administrative assignment and revocation. Test accounts are rolled back.
- For staging, compare actual history, checksums, triggers, policies and grants first. Rehearse restore and compare user, application and saved opportunity counts. Never apply the historical test SQL or Supabase stubs to a hosted project. Roll back application code first if necessary and retain the additive data.

## Original integration failure

The audit observed an HTTPX RemoteProtocolError during test_decline_pauses_task. The captured exception identifies the REST transport boundary. No HTTP response arrived. The original session left no matching server trace that proves which peer closed the connection. The test runs after other tests and the prior isolated run passed. A startup race is less consistent with those observations.

The original LocalDB and ASGI clients were not closed explicitly. Each case now owns its event-loop-bound clients, closes them on teardown and removes the auth override. The test-only REST transport uses loopback, ignores environment proxies, bounds request time and avoids reusing idle connections. Operations have no automatic replay. These are isolation measures, not proof of an idle timeout. A read-only probe returned 200 on the same connection at 0, 1, 3, 5 and 7 seconds. Container restart counts stayed at zero.

An early fixture edit omitted the PostgREST adapter assignment. That run was stopped and the adapter corrected. A separate interrupted run reached 22 passes before a docker exec timeout during setup for test_combined_or_groups_are_anded. Windows power events show sleep at 14:12 and return at 14:45 during the 2,049-second interruption. No matching power event was found in the original audit failure window. The two failures should be tracked separately. If the HTTP error returns, capture timestamped client transport events and matching REST logs with identifiers redacted before changing retry behaviour.


## Scope of prior checks

Before the interactive preview changes, 154 backend unit tests and 27 frontend tests passed. The 29 database tests passed twice on the restored baseline and once with the foundation migration. Frontend lint, type checking and the Next build passed at that stage. Further runs and browser work were interrupted when scope changed. These results cover the foundation only.

## Interactive preview

## Local EduHub preview

Start Docker Desktop. From the Education Initiative of RayneOps root run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-dev.ps1`. If dependencies are missing, first run `npm ci --prefix frontend`. Visit http://127.0.0.1:3100/ and use the account switcher. Use only sample data. Local sessions share a development database on port 54982. Keep backend/storage/preview private. Game state also uses browser storage.

The interactive preview runs Next.js with a local PostgreSQL database. The hosted stack below is separate. See docs/EDUHUB_FOUNDATION_REPORT.md for earlier foundation work.

Migration 0007 uses a separate private schema, a shared JSON document per tenant and an XP event ledger. The local launcher initializes only the preview schema. Before production, review concurrency, identity mapping, role grants and data migrations, validate game outcomes server-side, configure providers and run full checks. No remote deployment is implied. Studio preservation remains local pending independent remote verification.
