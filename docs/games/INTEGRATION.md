# EduHub integration

The [Next adapter](../../frontend/src/hub/Play.tsx) hosts all five games under /play. The current UI imports RayneImage, Lucide and the shared design tokens. Artwork is served locally from frontend/public/editorial. The original standalone documentation follows for reference. Its dependency and verification notes describe the upstream version.

# Host interface

The portable source is [src/arcade](../../frontend/src/arcade/). Keep those directories together. The Vite bootstrap, tests and lockfile belong to the standalone preview. No host migration has been run.

The only runtime packages are React 19 and React DOM 19 (19.3.1 in the preview). Use the host’s compatible pair. Next.js 15 with the App Router and React 19 is the intended target. This module imports no Next.js or Vite APIs. Preserve client directives and enable TypeScript JSX and CSS Modules. [style.module.css](../../frontend/src/arcade/ui/style.module.css) scopes styles under the player. Original inline SVG lives in [art.tsx](../../frontend/src/arcade/assets/art.tsx) and [map.tsx](../../frontend/src/arcade/games/the-governor/map.tsx). No public asset path, web font or global reset is needed.

## Minimal client wrapper

This example assumes the portable directory sits next to the wrapper. It keeps temporary state in memory and shows no verified account credit. Pass a game ID to skip the hub. Omit it for all five games.

```tsx
'use client'
import {useMemo, useState} from 'react'
import {Arcade, GamePlayer, type Host, type GameId} from './arcade'

export default function Play({gameId}: {gameId?: GameId}) {
  const [open, setOpen] = useState(true)
  const host = useMemo<Host>(() => {
    const cache = new Map<string, string>()
    return {
      player: 'guest', volatile: true,
      day() {
        const d = new Date()
        return new Date(+d - d.getTimezoneOffset()*60000).toISOString().slice(0,10)
      },
      load: key => cache.get(key) ?? null,
      save(key, value) { cache.set(key, value) },
      submit(_result, _actions) {},
      exit() { setOpen(false) }
    }
  }, [])
  if (!open) return <button onClick={() => setOpen(true)}>Play</button>
  return gameId
    ? <GamePlayer gameId={gameId} host={host} />
    : <Arcade host={host} />
}
```

For example, render `<Play gameId="memory-matrix" />`. The [public entry](../../frontend/src/arcade/index.ts) exports Arcade, GamePlayer, registry, ids, core types and five lower-level views. Prefer GamePlayer for an individual game because it owns the session and result flow. Remount with a new key when switching players. See [the preview adapter](https://github.com/RayneOps/codex-workspace/blob/ee5656e3bc10f23347d37a3ba899954df5d7f0c6/eduhub-arcade/src/preview/main.tsx) for local storage with memory fallback.

## Host contract and events

- Supply a stable pseudonymous `player` and a stable adapter. The synchronous `day()` returns YYYY-MM-DD for the host’s configured timezone.
- `load(key)` returns serialized state or null. `save(key, value)` persists the versioned book at `arcade:1:<player>` with one slot per game ID. Use a synchronous cache if backing it with a remote service. Handle storage failure in the adapter and set `volatile`. Pause and exit preserve a session. Resetting an unfinished game records abandonment.
- `exit()` returns control to the host. Optional `read(gameId)` opens related reading. Optional `seed` pins challenges for review. Keep `samples` false in production. Review [the case bank](../../frontend/src/arcade/games/bias-detective/engine.ts) before marking any record approved. There are currently zero approved cases.
- `submit(result, actions)` receives the [ResultV1](../../frontend/src/arcade/core/index.ts) object after local save. Fields include version 1, sessionId, gameId, rulesVersion, mode, seed, ISO startedAt and finishedAt, completed or abandoned status, numeric score, scalar metrics and proposedBadges. The second argument is an ordered JSON array of actions. It includes coordinates and phase transitions, grid indices, choice IDs, duel cards or budget edits and responses. Interpret actions using the matching game and rules version. Experiments and missed-concept drills do not submit new results.
- Metrics include Memory accuracy and run, Logic hints and errors, Bias missed and solved concepts, Dilemma totals and recognition, and Governor debt, reserves and satisfaction. Badge names are stable IDs. Dates are local earning days.

## Trust boundary

Treat the entire browser book, clock, proposed badges, scores and actions as untrusted. Never import guest XP into accounts. For account use, issue challenges server-side, validate legal turns and outcomes against the versioned rules, and persist the result and awards transactionally. Deduplicate by player and session, by player/game/day for daily XP and by player/game for first completion. Use a unique player/badge key for milestones. Display verified credit only from the server. Provide retries in the host submission service. The standalone preview has no account ledger, synchronization or guaranteed delivery.

## Phase 2 compatibility

The public client exports, Host callbacks, game IDs and ResultV1 envelope are unchanged. Standard still means Classic on Memory Matrix and Bias Detective. New sessions report rulesVersion 2 except Governor Baseline, which reports 1. Treat mode as an open string. New mode names are Sequence, Reverse, Distraction, Endless, Daily, Linked, Study, Survival, Tournament, Strategy Laboratory and Baseline.

The v1 storage key remains stable. The JSON book now has schema 2, sound preference, processed IDs, up to 100 recent results and a flag for recovered saves. [Recovery](../../frontend/src/arcade/core/storage.ts) upgrades compatible fields. Original Governor standard sessions use Baseline on resume. The changed Logic and Bias decks invalidate their old session slots with a notice. Stored XP, badges and bests survive compatible book migration. A corrupt book falls back to fresh state. Do not mix builds in different tabs. The preview listens for storage events and checks the latest snapshot before saving. Simultaneous writers still need an authoritative atomic store for account use.

Daily seed format is `daily:v2:<gameId>:<YYYY-MM-DD>`. The host supplies the date. Pin rules, content revision, mode and seed together for replay. The guest seed is predictable by design.

- Memory actions include Ready, hide, coordinates, interrupt, Check and Next. Validate phase, order and target count against the engine. A client clock cannot verify recall duration.
- Logic logs board size, cell indexes, clue toggles, undo, hint, link and check/solve. Rebuild both linked grids from the same seed. Recheck uniqueness and validity.
- Bias logs topic selection if applicable, answer IDs, hint requests, confirmations and advances. Pin the exact approved library and reconstruct the seeded case order. Never validate a draft as approved.
- Dilemma logs scene, card, reveal and guesses. Recompute tournament rules and actions in order. Laboratory setup and run are unscored.
- Governor logs allocation edits, reset or previous, budget array, response selection, extra repayment and final pay with choice and amount. Consecutive edits to a single allocation or repayment collapse to the last value. Validate the entire budget, available reserve, loan and repayment limits. Compute the next state once per year, then advance only on a legal transition.

Host services must independently reject inconsistent actions, duplicate years, illegal states and mismatched totals. These logs are replay inputs. The project includes no trusted validator, authentication or account writes.
