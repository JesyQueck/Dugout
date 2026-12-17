# Match engine design — step 2

> **Current status: Step 2C.** The original design and step 2B notes below are historical; the 2C status section at the end supersedes them.

## New files

```text
src/simulation/match/types.ts      match-specific state, inputs and output contracts
src/simulation/match/random.ts     seeded random generator
src/simulation/match/coordinates.ts metre and team-relative coordinate helpers
src/simulation/match/engine.ts     chunked headless positional engine and manager API
src/simulation/match/fast.ts       statistical simulator with the same result contract
src/simulation/match/shared.ts     input setup and shared accounting
src/simulation/match/index.ts      public exports
src/config/balance.ts              add a match section
src/data/types.ts                  compatibility comments only; no existing type changes
src/simulation/match/worker.ts     optional worker message adapter
 tests/calibrate.mjs               calibration and timing harness
 tests/match.mjs                   deterministic and API tests
```

## Time, coordinates and events

The pitch uses absolute metres: x 0–105, y 0–68. Home attacks right in the first half and left in the second; away attacks the opposite way. `toAttacking` and `fromAttacking` reverse both axes, preserving a right-handed team-relative view. Time is match seconds, integrated in 0.5-second steps. Each half has 2700 seconds plus event-driven stoppage. The clock is continuous; half-time is identified by a half field and event rather than by assuming the second half starts at exactly 2700. Events carry absolute positions in full mode and omit them in fast mode. Snapshots are optional, consist of Float32Arrays of 46 coordinates (22 player x/y pairs, then ball x/y) in stable lineup order, and are transferable.

## Contracts and existing types

No existing data types will be altered. The step-1 `MatchEvent` uses a different coordinate scale and cannot represent this contract, so the new engine defines separate `EngineEvent` and `EngineResult` types rather than silently changing it. Input references existing Player, Club and Tactics objects; lineups and benches are explicitly supplied. Existing players lack acceleration and natural-fitness attributes. Until those models are extended, use pace as the acceleration proxy and stamina plus professionalism as natural-fitness/recovery proxies; this avoids silently changing the models. Seed, referee strictness, weather and pitch are explicit match inputs.

## Positional play and decisions

Players track position, velocity, energy, role, duty, cards and injury. Formation slots are assigned by position; movement steers toward a ball- and tactics-shifted slot, with press, marking, cover and role-specific runs. Speed and acceleration are bounded by pace and current stamina. Ball decisions are scored for pass, through ball, long pass, cross, dribble, shot, hold and clearance; noisy softmax uses decisions, fatigue and context. Resolution uses attributes, pressure, distances, receiver and opponent skill, and seeded draws. Shots have distance/angle/pressure xG, shooter and keeper effects, and goal/save/block/miss/rebound outcomes. Set pieces, fouls, discipline, injury, offside and boundary restarts are modelled as simplified stochastic events, not a fully authoritative laws-of-football implementation.

## Execution, interventions and results

The class runs incrementally with `runUntil` and `runUntilNextKeyEvent`; both stop at the earliest requested point, full time, or key event. Public manager operations validate team, active lineup, bench and substitution availability. Basic AI interventions use those same operations. Events have stable IDs and event data; snapshots are separate from events, and fast mode intentionally records neither positions nor snapshots. Results include team and player statistics. No UI, commentary, storage or game loop is imported; a small worker adapter may call the same API.

## Fast mode and calibration

Fast mode samples aggregate chances and outcomes from team strength, tactical settings and the same configurable averages, producing the identical result structure with key events only and no positional fields. Calibration runs seeded equal-team full matches, a stronger/weaker batch and a fast/full comparison. Tolerances are explicitly stated by the harness. These are approximate targets, not a guarantee; report failing metrics honestly. Both modes are deterministic for identical inputs and seeds. Worker readiness means the core has no DOM or platform dependencies; timing is measured by the harness, not assumed.

## Implementation status and important limitations

This is an **experimental partial implementation**, not yet the complete match engine specified in the request. The following gaps must be addressed before treating it as realistic or using it for consequential game simulation:

- Ball actions resolve instantaneously; ball flight, ball boundaries and throw-ins are not simulated. Set pieces, penalties and offsides are simplified random triggers rather than positionally correct laws. Pass interception uses proximity, not interceptor anticipation/positioning; marking and covering are not modelled explicitly. Shot types, shooter angles, keeper one-on-ones, and distinct block/rebound trajectories are not fully modelled.
- Option utilities do not yet include every requested attribute, movement prediction, mentality or risk appetite. In particular, AI changes to mentality do not yet influence gameplay, so the chase/protect AI is not effective. Acceleration and natural fitness are proxies, as described above. Physical-state, injury and referee models are rudimentary.
- Substitution, dismissal and injury do not yet produce accurate per-player minutes and ratings in every case; per-player stats and fast-mode events/stats are incomplete. Team talks use a simple fixed morale effect. Injuries do not currently trigger automatic substitutions unless the separate fatigue rule applies.
- Snapshot player IDs describe the initial 22 slots; substitution events identify the incoming player and must be applied to update slot identity. Snapshot frames are individual arrays rather than one packed transferable buffer. Worker messages currently clone data rather than transfer buffers.
- Several internal simulation constants remain inline rather than in `balance.match`. The fast mode is independently tuned to the target distribution; it has not been calibrated across diverse strengths and tactics, nor tested for equivalence to full mode beyond the displayed averages.
- The calibration is a statistical smoke test, not proof of realistic football. A target can pass while the underlying causal model is wrong. The 1,000-match fixtures use the same two generated teams and seeds; broader validation, sensitivity tests and unbiased confidence intervals remain future work.

`npm test` runs the world and small deterministic match tests. `npm run calibrate` runs 1,000 equal-team matches in each mode and 1,000 stronger-versus-weaker full matches. `MATCHES` and `STRONG_MATCHES` may be set for quicker exploratory runs. `docs/calibration-output.txt` contains one measured run; elapsed time depends on the machine.

## Step 2B — quality diagnosis and partial fixes

### Root causes

The previous equal-strength teams averaged about 68 overall; goal chance was computed before the goalkeeper was consulted, so keeper skill did not reduce the probability of a goal. Passing improved by just 0.767 percentage points for a +10 change to any one of passing, technique or receiver first touch, before context/clamping; interceptor skill did nothing. A +10 improvement to all three dribble attributes increased the duel success chance by only 3.5 points, before bounds. Shot finishing and composure were averaged, and their entire original term varied only from 0.65 to 1.15; a +10 shift to both from 68 changed that component by about 5%. Random Bernoulli outcomes could swamp these small changes in individual matches. High-volume passes also generate many turnovers via model mechanics unrelated to opponent skill. Finally, adjacent seeds fed directly to an LCG had correlated initial states, distorting aggregate samples, especially fast mode. The old 47% figure was a sample, not proof of a single exclusive cause.

### Changes

- The RNG now avalanches the seed before its deterministic stream starts. This changes sequences for the same seed across engine versions; each version remains deterministic. Existing saved in-progress matches cannot be resumed bit-for-bit using the new RNG state unless versioned with their old engine.
- Passing now subtracts the nearest prospective interceptor's positioning/anticipation, calibrated relative to 68. A simultaneous +10 to those two attributes reduces the unclamped completion probability by 1.9 percentage points before contextual multipliers. The passer/receiver term is still +0.767 points per +10 to any single one of the three attributes, or +2.3 points for all three; distance, pressure and context also apply. Interception here means any failed pass assigned to the nearest defender, not a simulated trajectory.
- In a dribble/tackle duel, raising all three attack attributes by 10 now adds 6 percentage points; raising all three defending attributes by 10 subtracts 6. Effects are bounded by the duel clamp. These are the same complementary duel, not independent tackle and dribble trials.
- The goal-probability model now includes shooter finishing/composure relative to the keeper's reflexes, positioning, one-on-ones and handling. Holding the other factors fixed, +10 to both shooter attributes multiplies goal probability by about 1.245 around skill 68, before clamping. +10 to all four keeper attributes multiplies it by exp(-0.17), about 0.844. The subsequent conditional save outcome also increases by 2.3 percentage points when all three save attributes rise by 10. This is a keeper-adjusted goal probability recorded as xG, **not standard chance-quality xG independent of the goalkeeper**.
- Formation slots can be set using existing tactical player-role positions. Unfamiliar positions reduce contextual effectiveness; fatigue has a stronger effect. Formation positions are slot overrides, not a general-purpose formation parser. Attack/support/defend duty and a handful of roles shift movement; full role and style effects remain incomplete.
- Full-mode player stats now record minutes, distance, passes, key passes, shots, tackles, interceptions, dribbles, fouls, saves and a bounded event-based rating. Minutes stop on injury/dismissal. A key pass/assist uses the last retained completed pass, a simplified attribution rule. Fast-mode per-player accounting remains incomplete; ratings need validation, and distance uses integrated velocity rather than audited trajectory distance.
- Formation slot coordinates moved to config. The new `npm run check:engine-constants` guard currently **fails**, correctly exposing remaining inline values. It is separate from `npm test`; the requested configuration cleanup is unfinished. A few coefficients are described above in percentage points to make the signal-to-noise trade-off inspectable rather than hiding it behind aggregate wins.

### Remaining limitations

The fast model does not fully model individual player statistics or tactics and has not been matched to all strength-gap results. Ball flight remains instantaneous; throw-ins, correct restarts, positional offside, explicit marking and zonal cover remain unimplemented. Tactic changes after kickoff do not yet update all existing slot assignments; press and role effects are crude. Substitution snapshots retain original slot IDs, requiring substitutions to be replayed. The worker adapter has not been integration-tested in an actual browser. The player and match types in `src/simulation/match/types.ts` gained new per-player statistical fields; the pre-existing step-1 domain types in `src/data/types.ts` are unchanged.

The strength harness uses one matched pair of generated teams, shared tactics, equal fitness, and common seeds. The stronger-away case swaps home/away teams so home advantage stays with the host; +5/+10/+20 are attribute offsets and match the mean position-weighted overall difference for this fixture. Tactic/fitness checks are simplified sensitivity experiments, not evidence of realistic tactical outcomes. The high-press versus low-block scenario changes the home side only; the role experiment sets all players to attacking duty and the poor-fit experiment places most players at unfamiliar slots. These are deliberately large interventions. Read the raw run in `docs/strength-output.txt` for sample sizes, rather than inferring precise effects from a small batch.

### Measured step 2B outcome

The new equal-team run passed all listed full-mode ranges except away wins (33.8% against 27–33%). Fast mode matched all real-world ranges, but missed the explicit full/fast pass-accuracy tolerance; its strength-gap behaviour also diverged, especially when the stronger team was away. Therefore calibration is **not complete**. The 95% approximate binomial sampling margin around a 50% win rate with 1,000 matches is about ±3.1 percentage points; the listed target bands are point-estimate checks, not statistical proof. See `docs/calibration-2b-output.txt` and `docs/strength-output.txt`. The former reports full and fast target-range checks and a separate comparison using the documented per-metric tolerances in `tests/calibrate.mjs`.


## Step 2C — current implementation and limitations

- `npm test` now includes the engine numeric-literal guard; it passes. The formerly inline non-structural occurrences are in `balance.match.legacyLiterals`, grouped by source method, with source-expression comments. Each occurrence remains independently tunable. These mechanically migrated names are functional but should be given clearer semantic names in future; the guard permits structural literals 0, 1 and 2 and only checks `engine.ts`, not every simulation file.
- Engine-specific `TeamStats` gained `goals` and `goalProbability`; `PlayerStats` gained `xG` and `goalProbability`. `xG` is now pre-keeper and excludes morale/context: it uses distance, a geometric angle proxy, pressure, shot type (open-play/header), and shooter skill. `goalProbability` is the sum of keeper/context-adjusted per-shot probabilities. Both values are in shot/goal event data. The separate step-1 types were not changed. Fast mode currently uses the same constant for xG and goal probability, and does not model keeper effects. Penalties are still randomly awarded, use the ball owner's current location, and are labelled open play: penalty-specific xG is not implemented.
- Snapshot format changed incompatibly: `{interval,stride,frameCount,frames,identityHeaders}` replaces the old array of frames. `frames` is a single Float32Array with 46 values per frame. Each header maps `startFrame` onward to 22 slot IDs; substitutions at the same frame replace that frame's header. Worker completion sends a transferable copy of the packed array, retaining the engine's original so repeated result requests work. The test uses a structured-clone transfer mock, not a real browser Worker integration test. Version replay consumers accordingly.
- Injuries immediately use the best available position-familiar bench player if substitutions remain; otherwise the team continues short. AI attacking/defensive mentality now changes player target movement and shot-attempt propensity; a headless test triggers AI chase/protect and verifies a movement difference. No substitution windows, concussion rules or tactical injury severity are modelled.
- Simplified interaction terms were added: attacking pace against a high line and wide attack against narrow opposition alter shot-attempt propensity; opponent pressing and passing/technique interact in pass success, and higher pressing consumes additional stamina. Formation slot familiarity affects context, and duty changes movement. These are abstract multipliers, not spatially complete tactics; press-skill interaction uses the pressing *setting* as a pressure proxy even if no defender is nearby. Width and line effects are approximations.
- `tests/validate-2c.mjs` supports `VALIDATE_MODE=calibration` (200 pairs × 5 seeds by default per equal/gap condition) and `VALIDATE_MODE=factorial` (run with `PAIRS=200 REPEATS=20` for 4,000 matches). It generates 200 separate seeded worlds and team pairs, with different players and moderate tactical settings. Strength tests normalise the starting teams' position-weighted mean overall before imposing the gap. CIs are normal approximations based on pair-level means, reflecting repeated seeds per pair; metric SDs are across individual matches. PASS/FAIL checks the point estimate against a band, not whether its entire CI fits. The factorial analysis varies several factors together: group comparisons are exploratory, not isolated matched-pair causal estimates.
- Still limited: ball movement is instantaneous; realistic ball flight, throw-ins, correct restarts, positional offside, explicit marking and zonal cover remain unimplemented. Tactical slot changes at runtime are incomplete, and player statistics and fast-mode tactical/keeper modelling remain partial. Numerical calibration after these changes should be checked against the attached 2C output, not the historical 2B run.

### 2C sensitivity run: important interpretation

The 4,000-match factorial run has four 1,000-match fatigue groups and approximately 1,000 matches per tactical interaction cell. All factors vary simultaneously, so the row-level confidence intervals do not establish a statistically significant difference-in-differences. A high line versus a low line reduced home xG difference for both fast and slow attackers; the reduction was smaller for fast attackers (about −0.26 vs −0.48 xG). This is a relative interaction, **not** evidence that the current model produces realistic balls in behind. High pressing was associated with a lower pass accuracy for low-technique sides but higher accuracy for high-technique sides in this factorial sample; causal isolation and stamina-cost measurement are still needed. Wide attack versus narrow opposition showed an xG-difference gain of approximately 0.16 versus narrow attack; the corresponding gain against wide opposition was about 0.13. The interaction between those two gains is small and not established as statistically significant. Natural fit outperformed the deliberately poor-fit setup. Fitness levels 100/90/80/70 produced monotonically decreasing sampled win rates, but the factorial test does not prove the absence of a cliff at all other levels or in isolation. Full details and group sizes are in `docs/validation-2c-sensitivity.csv`.

### 2C validation outcome

The multi-pair equal-skill full-mode run missed the requested goal, pre-keeper xG, home-win and away-win bands. The +5 and +20 stronger-home win rates missed their bands; +10 passed on its point estimate. These failures replace the historical single-pair 2B results. The gap and sensitivity files include variability and interval information. Fast mode was not revalidated on the 2C multi-pair suite.
