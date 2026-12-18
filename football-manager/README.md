# Dugout — offline football manager

## Step 3D status

[Screen-by-screen audit](docs/ui-audit-step3d.md) · [Database schema](docs/database-schema.md) · [Tiny sample database](samples/tiny-database.json)

Dugout has a local main menu, generated or imported league selection, basic manager/club wizard, mobile bottom navigation, desktop sidebar, pre-match briefing, match-day/season-review flow, filters in the inbox, local theme and reduced-motion options. The database importer validates a small JSON schema, stores the active import in IndexedDB, and creates a career world with a round-robin fixture list. Old saves remain in the existing saves store; the IndexedDB schema upgrades from version 1 to 2 to add the separate database store. The current career save format is version 9; supported earlier career saves migrate on load.

This is an incremental polish pass, **not every requested feature is implemented**. Badge/photo ZIPs, images from imported files, sound, rich match timeline/celebration, virtualized tables, comprehensive modals/skeleton loaders and a full accessibility audit are not present. Imported data uses fictional templates for unspecified values. See the audit and schema for precise limitations. A restricted opaque-origin preview can deny IndexedDB; open a regular browser tab to save or import.

Run `npm run build`, `npm test`, `npm run test:browser` or `npm run test:full-ui`. The UI full-season test takes about a minute or two. The standalone `index.html` uses embedded worker code; the hostable `static/` folder includes `worker.js` and `app.js`. No external assets are required.

---


## Structure

```text
index.html                      Standalone offline build (embedded worker + assets)
static/index.html               Hostable static build
static/app.js                   Static build app
static/worker.js                Dedicated worker for hosted builds
src/
  config/balance.ts             Generation, match and simple career tuning
  data/                         Shared models, editable names, world generation
  simulation/                   UI-free engine, match models and original worker
  game/career.ts                Calendar, team selection, standings and season loop
  game/engineWorker.ts          Chunked user match and other-fixture worker
  game/workerClient.ts          UI-facing asynchronous worker client
  game/saves.ts                 Versioned IndexedDB save slots
  ui/app.ts                     Responsive screens and commentary templates
  ui/template.html              Self-contained style and HTML shell
scripts/build.mjs               Produces standalone and static builds
tests/season.mjs                AI-only full-season and save/load determinism test
tests/browser.mjs               Browser workflow checks for both builds + file://
docs/quick-tune-step3.txt       The single requested quick-tune calibration run
docs/match-engine.md            Match engine design and existing limitations
```

## Play

Open `index.html` in a current desktop or mobile browser, or serve `static/` with any static HTTP server. Everything needed is local; no backend or network is used once downloaded. IndexedDB must be enabled for saves. Some browsers restrict IndexedDB or worker blobs on `file://`; if so, serve the files locally instead (for example, `python3 -m http.server 8000 --directory static`) and open `http://localhost:8000/`. Browser data is local to the origin/device; exported save files and cross-device sync are not implemented.

Choose a club and manager name, set the XI and tactics, then Continue. On the match screen use key moments or skip to finish quickly. Pause to manage the team. After the user match the other nine fixtures run in a worker; the round is then autosaved. At the end of 38 rounds the dashboard shows a final summary and starts a new season. The clock advances one day at a time to the next match day, applying basic recovery; inbox items are available immediately rather than scheduled as separate future events.

## Build and test

With Node.js installed:

```sh
npm install
npm run build             # standalone index.html + static/
npm test                  # data, engine, snapshot/worker and config checks
npm run test:season       # two deterministic AI-only 380-match seasons (~2 min)
npx playwright install chromium  # first time only for browser tests
npm run test:browser      # headless Chromium: standalone, static and file://
```

The match engine runs without DOM or storage imports. The UI uses game-layer orchestration and a blob-backed Web Worker for both user and other fixtures. Saves contain save-format and engine versions and reject incompatible versions rather than silently corrupting them. Saves are made after a complete match day; an in-progress match cannot be saved/resumed.

## Scope and limitations

- This is a playable **prototype**, not a finished management simulation. Basic weekly training, player scouting, staff interviews, hiring, poaching, renewal and dismissal with a basic AI staff market, immediate transfer offers, player renewals, a basic youth academy, facility upgrades, user-club cash flow and an automatic fictional international tournament are playable. These systems are simplified; full board management and realistic physical ball flight remain incomplete. A basic 2D match view and simplified ground-plane ball travel are available. See `docs/limitations.md` for current detail.
- The match engine remains approximate. Passing, shots, injuries, restarts and AI have known simplifications in `docs/match-engine.md`. Full and fast modes have not been fitted to the requested tolerances; see `docs/phase1-fast-baseline.txt` and `docs/limitations.md`. The playable single-league career uses the existing full engine; an isolated multi-league prototype has been benchmarked using full and fast modes.
- Commentary is generated from key engine events with a small template pool. One-times and four-times speed track simulated seconds; key-moments or skip are much faster. Live ratings are provisional until full time.
- Tactical interaction is limited to the existing engine's slot familiarity, mentality and simplified settings. Basic tap, mouse drag and touch-drop swaps are supported; advanced team instructions and sophisticated substitution windows remain limited. Injuries are simplified one-week knocks; calendar advancement heals and restores condition on a fixed schedule.
- Only the user's results retain full event logs in the save; other fixtures retain scores and statistics. The historical table and results are reset at season rollover; the champion is included in the new-season inbox. Progression/regression is a small uniform age-based attribute change rather than a full potential/training model.
- `npm run calibrate` uses a single generated equal-team pair and is not a broad validation of realism. See `docs/quick-tune-step3.txt` for the one requested post-tune run; previous multi-pair validation is historical.

## Step 3B: worker diagnostics and tactics board

The static build tries a classic worker.js file first, then an inline Blob Worker; the standalone build uses the inline Blob Worker. Both ping before use. Neither uses a module worker or a transfer list for match messages. If worker creation, message delivery, execution, response handling or the 15-second request timeout fails, it records details and replays the match's acknowledged commands into a deterministic main-thread engine. The same game-time slices are used for other fixtures, with event-loop yields between chunks. A fallback banner stays visible, and Settings shows the browser, page protocol/origin, support flags and last recorded error. Error messages from browser worker load failures may omit the original stack; diagnostics cannot reconstruct information the browser does not expose. Copy uses the clipboard when permitted and a legacy fallback otherwise.

The existing save schema and engine/save version were not changed. The visual board displays fictional deterministic SVG portraits, player condition rings, formation slots and selectable roles. The board supports click/tap swaps, HTML drag and a basic touch-drop gesture. Instructions have presets and a live positional overlay. The lineup and match management panels reuse the pitch graphic. Custom preserves the current positions and supports slot swaps; it does not provide arbitrary free placement.

**Important sandbox restriction:** an opaque-origin sandbox (`sandbox="allow-scripts"` without `allow-same-origin`) may deny IndexedDB. In that case matches can still run (and use the worker fallback if CSP blocks Blob Workers), but saving cannot succeed inside that sandbox. Open the standalone file in a normal browser tab or host the static build on a normal origin to persist saves.

Validation commands after `npm run build` and `npx playwright install chromium`:

- `node tests/playtest-3b.mjs`: 38 rounds and rollover in both static HTTP and file builds at a 360px mobile viewport; forced-worker-failure round.
- `node tests/fallback-3b.mjs`: compares scores after normal worker, creation failure, asynchronous load failure, and mid-match post failure.
- `node tests/sandbox-3b.mjs` and `BLOCK_WORKERS=1 node tests/sandbox-3b.mjs`: sandbox matches, including CSP-denied workers. The sandbox denies IndexedDB in Chromium; this is reported, not silently treated as a save.

The real cause of a particular user's prior generic “worker failed” error is unknown because the prior version discarded the relevant browser error. A sandbox/CSP restriction is one reproducible cause; the diagnostic and fallback handle it, but should not be presented as a confirmed diagnosis of every user's environment. Main-thread slices check an approximately 8 ms wall-clock budget between individual engine ticks; a tick and browser rendering are not preemptible, so slow devices may still notice a longer pause.

### Revised Step 3B notes

Settings provides a persistent “Run engine on main thread” preference (session-only if localStorage is unavailable). When worker startup or operation fails and fallback succeeds, Diagnostics records the failure as **recovered**, shows the active session strategy, and the game displays an informational note. The first working strategy is remembered for the session. Error stacks are still available in Diagnostics. No save-format fields or engine-version identifiers changed; an actual prior-build save was tested.

`tests/worker-strategies.mjs` checks file, blocked-file/Blob, CSP-blocked/main-thread and explicit main-thread paths. `tests/tactics-compat.mjs` exercises an old save, tactics and 360px layout. `tests/responsiveness.mjs` measures browser timer gaps during a forced-main-thread match and round; browser timing is hardware-dependent. `docs/quick-tune-step3b-revised.txt` is the one requested calibration run. It did not meet every target.
