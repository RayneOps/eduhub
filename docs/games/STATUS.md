# feature/eduhub-arcade
All five games passed the standalone checks. See final verification below.

Shared Arcade and Memory Matrix passed. Phone evidence in screenshots/memory360.png. Hidden-tab interruption and offline play checked. npm test, npm run build and npm run browser passed at 360×820 and 1280×820 on /?seed=arevia.

Logic Grid passed. Independent enumeration found one solution for each of 100 seeds per size and both fallbacks. npm test, npm run build and npm run browser passed at 360×820 and 1280×820 on /?seed=arevia.

Bias Detective passed. 20 draft records validated. No editorial approvals. Approved-only deck empty as expected. npm test, npm run build and npm run browser passed at 360×820 and 1280×820 on /?seed=arevia.

The Dilemma passed. Mirror example 1500. Tested ten-round limit, ambiguity, hidden rules, same-draw experiments. npm test, npm run build and npm run browser passed at 360×820 and 1280×820 on /?seed=arevia.

Governor in progress. First-year test passed. Fiscal Guardian unreachable under specified schedule. Architect verified on seed 132.

Governor passed. npm test (9), npm run build, npm run browser passed including crisis refresh and ten-year report on both sizes. Parent typecheck found nested CLI imports. Move browser runner to .mts and recheck.

## Final verification

Branch `feature/eduhub-arcade` from clean `527a017`. The table identifies the first playable checkpoint for each game. Later shared changes were tested together.

| Game | Engine | UI | Tests | Browser | Known issue or limit | Commit |
|---|---|---|---|---|---|---|
|Memory Matrix|passed|passed|passed|passed|Speech depends on installed browser voices|fee3177|
|Logic Grid|passed|passed|passed|passed|Single-category mysteries only|fae992e|
|Bias Detective|passed|passed|passed|passed|All samples await editorial review|4742a46|
|The Dilemma|passed|passed|passed|passed|Fair coin can fit every history, so unique identification requires deterministic practice|22dc129|
|The Governor|passed|passed|passed|passed|Fiscal Guardian unreachable under default debt rules|400ab0a|

- Node 24.22.3. Inside this folder, `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` (11 passed), `npm run build` and `npm run browser` passed. npm used a writable temporary cache. Vite ignores Next client directives when bundling the standalone client. The source retains them.
- [Browser journeys](https://github.com/RayneOps/codex-workspace/blob/ee5656e3bc10f23347d37a3ba899954df5d7f0c6/eduhub-arcade/tests/browser.mts) used Chromium at 360×820 and 1280×820 with reduced motion, route `/?seed=arevia`. [Full-page PNGs](https://github.com/RayneOps/codex-workspace/tree/ee5656e3bc10f23347d37a3ba899954df5d7f0c6/eduhub-arcade/screenshots/) include the hub, five games and a resumed crisis at both widths. Tested practice, standard play, completion, replay, refresh and return. Also exercised hidden recall, offline Memory after load, keyboard grid and storage denial. Full cross-browser, screen-reader, speech and physical-device testing remain open.
- Parent baseline and final comparison used a separate checkout at 527a017 with parent dependencies installed. Parent `npm run typecheck`, `npm run lint` and `npm run build` passed before and after adding Arcade source and tests. The .mts runner keeps preview-only dependencies outside the parent TypeScript glob. No parent configuration changed. No Next 15 integration or production deployment.
- Preview XP is provisional. Local storage can be edited. Single-tab guest progress has no concurrency guarantee or server validation. The active game persists, while temporary post-result experiments and missed-concept drills reset on refresh. No reviewed educational content or verified account rewards are implied.

## Governor evidence

The tutorial confirmed education 48, health 52, food 55, employment 60, satisfaction 51, reserve 5, debt 20, revenue 98 and next available 96. Effects due in year three were checked. [Paired simulations](https://github.com/RayneOps/codex-workspace/blob/ee5656e3bc10f23347d37a3ba899954df5d7f0c6/eduhub-arcade/tests/governor.test.ts) used the same 100 seeds (0 through 99) per strategy, topped up productive sectors from spare funds and bought response A when reserves covered it.

| Starting department plan | Mean | Maximum |
|---|---:|---:|
|15/15/15/15/10/5|70.96|72|
|26/20/14/14/11/5|70.80|75|
|14/14/20/14/24/5|72.17|75|
|20/17/20/14/18/5|71.74|76|

Early business and infrastructure investment had the best mean, consistent with revenue feedback. The narrow spread and different peak scores do not establish a universally dominant plan. No tuning applied. Education Champion occurred in the education-heavy plan. Run `node_modules/.bin/tsx tests/search.ts` for the adaptive policy that reached Architect of Prosperity on seed 132 with 80 points. Fiscal Guardian requires zero debt. Starting at 20 with nine repayments of 2 leaves at least 2, so the badge remains conditional and is never advertised as attainable. An extra repayment mechanism would require a rule change.

## Phase 2
Baseline de447f3 reproduced before edits. All 11 tests, lint, build and both browser journeys passed. Review found stale tab overwrites and incomplete save validation. Governor v2 in progress.
Governor v2 passed original browser journeys, build and 12 tests. See SIMULATIONS.md for 6,000 campaigns.
Memory variants and linked grid added. 14 tests passed including 200 linked puzzles.
Bias and duel expansion passed typecheck and 16 tests including 100 draft records and 64 strategy pairings.

### Phase 2 final verification

The earlier final verification section records edition 1. This section supersedes it. The review baseline was de447f3517068d82a74f71d328e8f47d9fa0d2ac on feature/eduhub-arcade.

| Game | Engine | UI | Tests | Browser | Limitation | Feature commit |
|---|---|---|---|---|---|---|
|Governor|passed|passed|passed|passed|Draft news, simplified model|f8101a9|
|Memory Matrix|passed|passed|passed|passed|Firefox 390px height exception below|282db12|
|Logic Grid|passed|passed|passed|passed|Linked mode uses two sequential grids|282db12|
|Bias Detective|passed|passed|passed|passed|100 drafts awaiting review|63bd43b|
|The Dilemma|passed|passed|passed|passed|Experiments cover one match|63bd43b|

- Passed npm run typecheck, npm run lint, npm test (19), npm run build, npm run variants and npm run browser. The simulation table is in SIMULATIONS.md. Standard browser journeys cover practice through results, resume and replay in all games. The variant checks cover alternate modes, invalid storage and two-tab settings sync.
- All five journeys passed at widths 320, 360, 390, 768, 1280 and 1440 in Chromium, Playwright Firefox 162.0.1 and WebKit 27.2. Height was 820 except Firefox at 390×700. In headless Firefox at 390×820 the automated click at the bottom of the tutorial did not deliver a pointer event. Enter worked. Reducing the height caused scrolling and restored normal click delivery. Firefox widths were rerun in isolation. Keep this on the physical-device review list.
- Chromium captured 24 full-page screenshots at 360 and 1280, including gameplay and results. Seed arevia. Automated checks included document overflow and map-control intersections. No comprehensive assistive technology or physical-device audit. After the width sweep, stricter malformed-state guards were verified with unit tests and the final Chromium journeys at 360 and 1280.
- npm run build generated the standalone preview served on port 3000. No production service or parent app was modified. The browser binaries and temporary Linux dependencies stayed in ignored node_modules.
