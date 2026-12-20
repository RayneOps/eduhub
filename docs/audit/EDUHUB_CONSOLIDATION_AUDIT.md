# Consolidation audit — sanitised repository summary

The complete original report and historical local assessments are preserved in the excluded docs/audit/private directory. Review them locally before any disclosure.

Keep the existing EduHub repository and its FastAPI, Next.js and Supabase components. Preserve migration history including the recovered 0005 reconciliation. Keep Novr Academy read-only. Academy Studio is retired and local source preservation still requires independent remote verification before removal. See the [foundation report](../EDUHUB_FOUNDATION_REPORT.md) for earlier verification boundaries.

## Relocation

The independent main checkout moved one level up with its original Git directory, branches, refs, index and local settings. There were no linked worktrees or staged edits. SHA-256 comparison of 243 tracked and visible untracked files found no differences immediately after relocation. The enclosing company repository tracked no files below this root. Its local exclude now covers this whole directory.

| Class | Contents and disposition |
| --- | --- |
| Active | frontend, backend, scripts, supabase, .github, root manifests, attributes, README and source tests. The previously hidden publicSecretsGuard test is trackable. |
| Local | backend/.env, frontend/.env.local, backend/storage including preview state, backend/.venv and frontend/node_modules moved with their runtimes and remain ignored. |
| Documentation | Historical reports, including the former root report.md if present, are held privately. Current guidance is organised under docs. |
| Generated | OpenOrbit retains the old Next output, generated typings, incremental metadata and Python tool caches. Current output regenerates beside each runtime. |
| Legacy or uncertain | OpenOrbit/INDEX.HTML is retained for owner review. The development-only demo seed is trackable after inspecting its fictional records. |
| Git | No remote changes. Local company exclusion is machine-specific. |

To reverse the relocation, stop both services, preserve all new work and move the active checkout intact into an empty sibling staging directory on the same volume. Reconcile retained generated files separately before restoring the prior folder name. Never overlay a populated Git directory.
