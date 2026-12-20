# EduHub Arcade · Phase 2 handoff

The implementation and test evidence are pinned at **c61f896f6da6e6bc5bd82929e96a37e67b942432** on [feature/eduhub-arcade](https://github.com/RayneOps/codex-workspace/tree/feature/eduhub-arcade/eduhub-arcade). The following documentation-only commit contains this report. Use `git log -1 --format=%H -- PHASE_2_REPORT.md` in the portable folder to identify that handoff revision. The accepted starting commit was de447f3517068d82a74f71d328e8f47d9fa0d2ac.

## What changed

- **The Governor** adds a playable v1 comparison mode, post-response repayment, ten labelled indicators, eight inspectable map sites, development-dependent artwork, allocation comparisons and 25 illustrated or visually signposted news events. The final timeline includes annual cash, debt, revenue, employment and response alternatives. Fiscal Guardian is attainable in v2.
- **Memory Matrix** adds ordered and reversed recall, distractors, endless play and a daily board. Scores and recent bests are separated by mode. The numbered sequence remains readable with reduced motion.
- **Logic Grid** adds 12 themes, clue checkboxes, row and column contradiction feedback and linked item/time deduction. Tests verify uniqueness and complete paths on 100 linked seeds per size, in addition to the original independent enumeration.
- **Bias Detective** has 100 sample records across 20 topics. Each answer has an explanation tied to the scenario’s decisive clue. Study, Survival, Daily and missed-concept practice supplement Classic. No case is approved.
- **The Dilemma** adds six settings, partner variations, animated choices, shared-round counts, payoff meters, an alternative combined score, three-opponent tournaments and a strategy laboratory. All eight prior algorithms and payoffs remain intact.
- **Arcade** adds daily entry points, recent sessions, gallery, mode history, optional tones, celebration feedback, save migration and a stale-write check. XP stays provisional. A pending non-daily run is preserved when a daily shortcut is selected. Finish or reset that run to switch.

## Results and decisions

The original 11 tests and browser journeys passed before implementation. The expanded suite passed 19 tests. The build, lint, typecheck, variant suite and all five browser journeys passed. See [STATUS](STATUS.md) for precise viewport coverage, the Firefox click exception and limitations. [Screenshots](https://github.com/RayneOps/codex-workspace/tree/ee5656e3bc10f23347d37a3ba899954df5d7f0c6/eduhub-arcade/screenshots/) are actual Chromium captures. The Vite client bundle measured about 99 kB gzip plus CSS. This is a build-size measurement only. No sustained frame-rate or low-end hardware benchmark was run.

The [6,000-term comparison](SIMULATIONS.md) found v2 means ranging from 57.98 to 74.07. Balanced led on average score. Growth generated 131.3 revenue versus 119.7 for Balanced. Care led on health and Schools on education. More distinct policy allocations expose trade-offs that a common surplus rule had obscured. Retained baseline index, revenue and weighting formulas for comparability.

## Integration and remaining work

The public Host and ResultV1 types remain compatible. See [integration notes](INTEGRATION.md) for rules versions, migration and the action contract. The local guest book is not a trusted account record. Live simultaneous writes are not transactional. A future host needs authoritative validation and idempotent account awards. Old Logic and Bias session slots are reset because the seeded content changed. Aggregate bests and awards are retained for compatible saves.

[Rules](GAME_RULES.md), [achievement conditions](ACHIEVEMENT_MATRIX.md) and [content review](EDUCATIONAL_CONTENT_REVIEW.md) accompany this handoff. Human editorial review, physical-device testing, comprehensive screen-reader testing and actual EduHub integration remain open. No account services, production deployment, merge or parent website changes were made.
