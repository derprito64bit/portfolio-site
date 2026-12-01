# Orchestrator plan: the website, until it's live

**Track: the website only.** The owner said (2026-10-27): "let's hard focus on the website portion first i want to be able to have a proper portfolio ready first over having project ion overtaking priority".
- The Manor and Painting Worlds (game repo derprito64bit.github.io) stay paused until this site is live. Don't touch them.
- One crew at a time, one stage per session.
- The owner gives each stage the go-ahead and caps crew rounds.

## Where things stand (2026-12-01, the placeholder site is live)
- **The placeholder site is live at https://derprito64bit.github.io/ since 2026-12-01 (D-063).** It is main at 51e7ab1 (distHash ffa2726b), published by the fork's `publish.ps1 -NoManor`. Every page is noindex and the sitemap is empty (D-013). gh-pages is at 60b9d21; the rollback point is b9c2b60. Republish only when the owner asks (open question below).
- **The code audit is staged** (owner, 2026-11-28 to 11-29). 160 findings (56 deadweight, 36 unoptimized code, 68 structure). Stage 1 is done: 31 deadweight items checked, 11 confirmed as written and 20 real but not a simple deletion. The interim report is `portfolio-evidence/v2/code-audit/2026-11-28/REPORT-interim.md`, with `findings.json` beside it. **Stages 2 to 5 run only on the owner's word**, with one Sonnet check per finding: the 36 pf items; the 68 st items; the last 25 dw items and a gap check; the final report and an optional clean-up PR.
- **Usage:** the owner needs usage for schoolwork (2026-11-29), so heavy agent work runs in stages and waits for their word.
- **2026-11-15, the owner answered eight questions (D-057 to D-062):** budgets-v2 is confirmed ('Balanced', D-057): the host-independent rows (every byte cap, the media caps, CLS from a deterministic trace, the engine-counter rows) bind as must-fix now, and every budget applies on phones, which get the full experience; the idle rule D-053 is confirmed, so the intro's redraw at the display rate is a W-V3 must-fix; the video rules stand as proposed. Fonts: 200 kB in at most 4 files, target 170 kB (D-058; today about 270 kB in 6, for W-V3 or W-V4). Timed tests wait for one quiet-window set before G3a (D-059): no timed set at any crew's approval candidate, and the Lighthouse baseline is taken in that window. At the cap, a crew with no must-fix left is merged with CI green and its should-fix items queued in #106, without asking (D-060). Hosting option A is approved: W-R runs the game repo's publish.ps1 once (D-061). The five plan questions are closed (D-062).
- **W-V1 and its fix pass are done: the project view and Flux's film prints are on main, with the review's 30 items and W-V1's 8 queued leftovers fixed. Next = launch W-V2 in a fresh session (NEXT STAGE below).** #21 is closed.
- **main = 51e7ab1 plus the 2026-12-01 docs PR (D-063).** The test-only #133 (51e7ab1) fixed main's CI after the fix pass (LOG 2026-11-28). Merged in W-V1 and the fix pass:
  - #113 (f4fbb8f): `crew-config.json` pins crew, gate, judge and jury to `opus`, so they never inherit the session model;
  - **W-V1 #114** (982cf90, crew head d8385f6): `/work/<slug>/` as a static page opened in-app with history, content model v3, the image ladder, prints sized by their images, playback and video prints. Three rounds; at the cap the gate passed every row, CI was green and the jury scored J1 8, J2 7, J3 8, J4 8, J5 8;
  - #129 (faa0b91, into `crew/w-v1` before #114): the last must-fix, `wv1-pb-arrows-focus`, in one source file (`playback.ts`), passed by an independent Opus verifier (`portfolio-evidence/v2/W-V1/faa0b91/verify/`);
  - #130 (e4a3502): W-V1's close-out docs;
  - **the fix pass #131** (8e01883, branch head 249431f): all 38 items, each reproduced before it was fixed. f02: the dimmed caption strips read 7.5:1 (main 2.88:1; floor 4.5:1). f03: the brackets glide and land in about 204 ms on a wheel stream (main snapped in 29 to 72 ms). The jury scored J1 8, J2 8, J3 8, J4 8, J5 8. It also split CI into two jobs (see CI below).
- **Bytes at 8e01883:** critical JS on `/` 66,221 B gz (+181 B in the fix pass; cap 80 kB, target 65 kB), on `/work/<slug>/` 59,967 B; CSS 7,743 B; all 47 size-limit rows pass. **Tests:** the W-V1 suite has 262 rows (131 per engine) and 83 negative plants.
- **Side work, ready for the next stages** (`portfolio-evidence/v2/sidework/2026-11-16/`, read-only workflows run beside the crew):
  - `pr114-review.md`: 38 findings, 33 survived two skeptics, 32 new; the 30 still present went into the fix pass;
  - `fix-pass-plan.md`: done (#131);
  - `specs/wv2/draft-3.md`, `specs/wv3/draft-3.md`, `specs/wv4/draft-3.md`: spec drafts, each refuted twice, to re-check against main 8e01883 before posting;
  - `watchlist.md` (#65: nothing to adopt; Spline and Unicorn Studio fail the no-watermark rule), `queue-106-triage.md` (22 items: 18 open, 1 fixed, 1 mostly fixed, 2 moot), `content-intake-kit.md` and `hosting-preflight.md`.
- **CI has no GPU.** GL runs in CI only at G1 (640 × 400, DPR 1); the rest runs on the flat path (`H_NO3D=1`). Full-size GL runs (smoke, idle, Lighthouse, and W-V1's GL readout row, which skips in CI) are one command each on the reference host. CI runs two jobs in parallel, `check` and `w-v1` (Paths and tools).
- **The Lighthouse baseline is blocked (host):** the PC was busy (6 host-suspect mobile runs; the desktop precheck stayed busy 30 minutes). Re-run it in the owner's quiet window with the one command in `portfolio-evidence/v2/baseline/README.md`. Under D-059 it is taken in the one pre-G3a quiet-window set.
- **Over budgets-v2 on main (pre-existing, each in #106 with its stage):** fonts about 270 kB in 6 files against 200 kB and 4 (D-058); CLS on `/` 0.0978 mobile (host-suspect runs) and 0.051 desktop (one clean run); the intro redraws at the display rate (about 240 fps on the 238 Hz host; must-fix in W-V3, D-057). Critical JS on `/` is 66,221 B gz at 8e01883: over the 65 kB target, under the 80 kB cap (information only, ruling 6929055151).
- **The queue is #106** ("Follow-up queue (v2)"). W-V1's leftovers are in its comment 6951226401: items 1 to 8 are closed by #131; items 9 to 14 stay open with their stages. The fix pass's own leftovers are in comment 6969424785: 23 items, each with a done-when line and its stage (CI and tests, keyboard, the flat path's console error, playback history, media, design notes, and `wv1-wk-open-freeze` updated).
- **Session cost (W-V1):** the crew loop about $195 (rounds of $64, $52 and $80; an API-equivalent estimate). The side work: two read-only workflows of 148 and 72 agents, all Opus or Sonnet. The fix pass: two workflows of 16 and 2 agents, all Opus.
- **System review:** `portfolio-evidence/loop-audit/SYSTEM-REVIEW-2026-10-13.md`.

## Operating model (adopted by the owner 2026-10-27; recorded on #91)
The rules are the review's "Proposed operating model".

1. **Round:**
   - the crew opens or updates its PR;
   - then, in parallel: the functional gate (Chromium and WebKit, with a visual read, the deterministic frame-count probes ×3 and 1 Lighthouse run), **one** time-boxed breaker pass scoped to the diff, and, on slice PRs, a **design/motion jury**;
   - then the judge.
   - No per-round perf agent and no approval refuters.
   - A second breaker pass runs only for GL-lifecycle or navigation diffs, and W-F-m3 gets 2.
2. **Must-fix (pre-launch taxonomy):**
   - **Blocks:**
     - an acceptance-row failure;
     - a regression against main on a default visitor path, proven by a main-SHA control;
     - a budget breach beyond its tolerance band, reproduced in a second clean set;
     - on slices, a design row below target.
   - **Rare-edge regressions** block only when the fix is at most one crew task with no new harness.
   - **Everything else goes to #91** with a done-when line: anything pre-existing on main, tooling hardening and single-run flakes.
   - **A busy host means "blocked, rerun".** It never means "cannot approve". A should-fix doesn't become a must-fix just because it recurs.
3. **Perf (D-059, owner 2026-11-15):**
   - crews gate on host-independent rows only: bytes in CI size-limit, the media caps, CLS from a deterministic trace, the engine counters, and the functional gate;
   - host-timed rows (the gate's single Lighthouse run, LCP, FCP, TBT, the longest boot task, the 4x-CPU rows, main-thread time at rest, honours-pass GPU time) are measured when convenient and reported with a host-suspect flag, but never block a crew;
   - **no timed set at a crew's approval candidate** (this replaces "once per PR at the approval candidate"). One full timed set runs once, in one owner-given quiet window, before G3a: the Lighthouse baseline (5 mobile and 5 desktop runs), mobile TBT (10 runs), and the 4x-CPU frame and long-task rows. Its misses become G3a must-fix items.
   - That set comes from the detached script queue with a hostload precheck, under R1 to R5.
   - A fail must reproduce in a second clean set. An investigator agent with main controls runs only on a fail.
4. **Caps (D-060, owner 2026-11-15):**
   - Crews: **3 code rounds plus 1 evidence round**.
   - Stop early if the must-fix count hasn't fallen for 2 rounds.
   - At the cap, when no must-fix remains (only should-fix items), the orchestrator merges with CI green and queues the rest in #106 with done-when lines, without asking.
   - Only when a must-fix still blocks at the cap does the owner get a 5-line summary: merge with follow-ups, one more round, or hold.
5. **Waits and context:**
   - no LLM call blocks longer than **270 s** (the cache lives 5 minutes);
   - each agent gets a small versioned **spec** (10k chars or less), an open-items digest (3k or less) and the last judge verdict, never whole threads;
   - a crew whose context passes about 400k hands off to a fresh agent.
6. **Cost:**
   - Post a cost line per round (ledger scripts in `portfolio-evidence/loop-audit/review-2026-10-13-scripts/`).
   - No budget pause; the owner cares that spend buys visible quality.
   - **Models (owner 2026-11-16):** the orchestrator session runs on Fable and only orchestrates; every agent it spawns runs on Opus or Sonnet. `crew-config.json` pins crew, gate, judge and jury to `opus` (xhigh), so they never inherit the session model.
   - The global CLAUDE.md token rules apply: Opus at xhigh only for crew, gate, judge and jury; sonnet or haiku at low or medium for search, mechanical and verify stages; the muse-worker agent for routine scripting while its router runs.

### Operating model: kept, with small changes (PLAN v2)

The lean loop stays as written in PLAN.md. Changes:
- **Crew ids:** `W-V0` to `W-V4`, then `W-R`. Branches `crew/w-v<n>`. Config keys `wv<n>`. Evidence root: `C:\Users\Aaron\Documents\GitHub\portfolio-evidence\v2`.
- **crew-config defaults:** `breaker.extraPassGlobs` becomes `src/evf/gl/**`, `src/evf/router.ts`, `src/evf/project/**`, `src/pages/**` and `src/layouts/**`. A diff there gets 2 breaker passes (navigation or GL lifecycle).
- **Jury:** the motion benchmark stays the bar. Each slice's spec names its rows. The jury also checks the "never become" list in docs/agents/north-star.md.
- **Caps:** slices get 3 code rounds plus 1 evidence round. Stop early when the must-fix count is flat for 2 rounds. At the cap with no must-fix left, the orchestrator merges with CI green and queues the should-fix items in #106 (D-060); only a must-fix still blocking at the cap goes to the owner as the 5-line summary.
- **Budgets:** budgets-v2 is confirmed (D-057; fonts per D-058). Its host-independent rows bind as must-fix in every crew now. The host-timed rows bind only at the one pre-G3a quiet-window set (D-059); before that they are reported with a host-suspect flag and never block a crew.
- **W-V0 is not a crew loop.** It is two orchestrator PRs, built from `C:\Users\Aaron\Documents\GitHub\portfolio-evidence\research-reset\2026-10-29\plan\w-v0-checklist.md`. W-V0a (land, delete, re-point) is mechanical: one Sonnet worker (medium). W-V0b (engine counters, `?vf-test` gating, the smoke, the baseline) is the base of every later gate: one Opus builder (xhigh, as for crews). One Sonnet verifier checks each PR, and CI must be green. W-V1 cannot start until both have merged.
- **Cost basis:** W-S2 took 4 rounds for about $140 in crew runs (rounds of $59, $32, $28 and $20), plus about $70 for the orchestrator session.

## The pick (D-038, D-039)

> "wow all of these are so good i don't know how to choose i love every single concept for some parts of how they display things, but i'd say ill go with the first option viewfinder combined with flux's unique way of displaying awards and medals for each project, along with fluxes film prints integrated into viewfinder's view project feature having different  sizes of film prints fordifferent images sizes respectively"

- **Base:** Viewfinder (`concept/viewfinder` @ e53a047).
- **Graft 1:** Flux's honours display (the arched refracting glass and the medal on a thread, both pushable). It shows on each project that has honours, and in the honours section (D-043).
- **Graft 2:** Flux's film prints, inside Viewfinder's open-project view, each sized by its image's aspect and pixels (D-044).
- Nothing else from Flux: no fluid, marbling, Roboto Flex, Lenis or second engine.

## Plan v2 files

- Decisions D-038 to D-062: `docs/agents/decisions.md`. North star v2: `docs/agents/north-star.md`. Budgets (confirmed by the owner 2026-11-15, D-057 to D-059): the budgets-v2 section of `docs/agents/budgets.md`.
- The landing checklist and the first crew spec stay in the evidence repo: `C:\Users\Aaron\Documents\GitHub\portfolio-evidence\research-reset\2026-10-29\plan\w-v0-checklist.md` and `C:\Users\Aaron\Documents\GitHub\portfolio-evidence\research-reset\2026-10-29\plan\first-crew-spec.md`.
- Owner questions: the "Owner questions" section below.

## NEXT STAGE: launch W-V2 (#22)

Done before this point: W-V1 (#114, merged as 982cf90, with #129 for its last must-fix), the W-V1 fix pass (#131, merged as 8e01883), the leftovers in #106 (comments 6951226401 and 6969424785), and the side work in `portfolio-evidence/v2/sidework/2026-11-16/`. Start a fresh session. W-V2's jury prompt fix has merged (the prompt no longer names `__stage.seek`; audit dw-16).

**Go-ahead:** the owner gives the go-ahead before the crew loop launches (step 3), as for every stage. The spec work (step 1) needs none.

1. **Spec:** finalise it from `C:\Users\Aaron\Documents\GitHub\portfolio-evidence\v2\sidework\2026-11-16\specs\wv2\draft-3.md`, re-checked against main 8e01883. The fix pass changed files W-V2 builds on (`src/evf/main.ts`, `src/evf/project/playback.ts`, `src/evf/style.css`, `src/pages/index.astro`, `src/pages/work/[slug].astro`, `src/lib/content/**` and `.github/workflows/check.yml`), so each of draft 3's assumptions about them is re-checked there. Its second refutation raised 5 blocking points that draft 3 says it addresses; that is not re-refuted yet, so a refuter checks it once more. The spec also says where W-V2's browser rows run in CI (the `w-v1` job's layout) and what that adds to the job's time. It folds in the #106 items staged for W-V2: `wv1-gl-context-loss` (6951226401 item 9) and `fp-flat-ogl-console` (6969424785 item 10); W-V2's gate runs the GL readout row on the reference host (6969424785 item 1). Then post it on #22 and save it as `portfolio-evidence\v2\specs\wv2\spec-v1.md` with `meta-v1.json`. Draft 3's preamble lists its launch prerequisites (O1 to O6), among them a `wv2` entry in `crew-config.json`, which main does not have yet.
2. **Preflight.** At least 4 GB of free memory. The live preview (`portfolio-preview/preview.py`, :4400 main and :4401 the crew PR) running; start it detached if not (`Start-Process python preview.py -WindowStyle Hidden`). No other perf-lane holder.
3. **Launch** from a sibling worktree at origin/main (never from `portfolio-site/.claude/worktrees/`):
   `node scripts/fleet/loop/launch.cjs wv2 --spec C:\Users\Aaron\Documents\GitHub\portfolio-evidence\v2\specs\wv2\spec-v1.md --spec-meta C:\Users\Aaron\Documents\GitHub\portfolio-evidence\v2\specs\wv2\meta-v1.json --out C:\Users\Aaron\Documents\GitHub\portfolio-evidence\v2\runs\wv2`
   It prints LAUNCH READY. The Workflow tool loads scripts only from inside the working directory, so copy `<out>\crew-loop.wv2.js` byte for byte to `.claude\workflows-run\` under the session's working directory, then run `Workflow({ scriptPath: '<that copy>' })` with no args.
   No quiet window and no timed set at W-V2's approval candidate (D-059). The gate's one Lighthouse run is reported with a host-suspect flag and never blocks.
4. **Confirm the first agent's model is Opus** within minutes of the launch (its `agent-*.meta.json` in the run's transcript folder). If it is not, stop the run before it pushes anything and fix `crew-config.json` first.
5. **Watch** each round with `orchestrator-tools/2026-10-27/round-watch.mjs --stale 240` (one W-V1 crew stage ran past 90 minutes without a journal write), and post a cost line per round (`scripts/fleet/cost-line.mjs`). Reap browsers after each round. After a round that adds tests, check each CI job's time against its cap.
6. **At the cap** (3 code rounds plus 1 evidence round), per D-060: with no must-fix left, merge with CI green and queue the should-fix items in #106 with done-when lines, without asking. Only when a must-fix still blocks, give the owner the 5-line summary: merge with follow-ups, one more round, or hold.
7. **Size check after round 1:** as the final spec sets it (draft 3: about 2,000 changed lines under `src/`; over 2,600, or A1 to A6 failing, moves A11, then A12, then the row's paging into a W-V2b slice).
8. **After merge:** update the build-log artifact, back up, log, and move on to W-V3 (#20) in a fresh session, from `specs/wv3/draft-3.md`.

## The crew order to go-live

| # | Id | What | Issue | Jury | Caps | Rough cost |
|---|---|---|---|---|---|---|
| 0 | W-V0 | **Done 2026-10-29** (#108, #110; the name #109). Landing, two PRs. W-V0a: Viewfinder on main, Darkroom deleted, checks and harness re-pointed. W-V0b: engine counters, test gating, smoke, baseline | #11 | no | each: 1 build + 1 fix pass | $50-90 |
| 1 | W-V1 | **Done 2026-11-17** (#114, merged as 982cf90; its last must-fix #129; the fix pass #131, merged as 8e01883 on 2026-11-18). The project view and the film prints, in three rounds | #21 | yes | 3 code + 1 evidence; 2 breaker passes | $140-230 |
| 2 | W-V2 | The honours display (Flux's glass and medal), per project and in the honours section | #22 | yes | 3 + 1; 2 breaker passes | $110-180 |
| 3 | W-V3 | The EVF and gallery: real media in the frame, life at rest, the jury's open items | #20 | yes | 3 + 1; 2 breaker passes | $100-170 |
| 4 | Content | The owner's facts, media, honours and order | #32 | no | 1 PR | $10-25 |
| 5 | W-V4 | Floors and performance: no-WebGL, no-JS, WCAG 2.2 AA, phone, perf, meta | #24 (+#26, #82) | yes, 2 rows | 2 + 1 | $80-130 |
| 6 | W-R | Hosting (option A) | #12 | no | 1 + 1 | $20-40 |
| 7 | G3a | The owner's review, then go-live hidden from search (D-013) | #101 | no | 1 must-fix round if needed | $15-60 |

**Why this order.** W-V0 gives a clean base: one codebase, no dead weight, green checks, and the counters every later gate reads. No crew starts before it has merged. The owner sees the blend first in W-V1: Flux's prints inside Viewfinder's open project. It is built on its permanent parts: a real route, the static article, content model v3 and the image ladder. W-V2 adds the honours to that same page, and the honours section. W-V3 polishes the EVF once both grafts are in, so its jury judges the whole blend. The content step comes before W-V4, so the floors and the perf pass run on real media.

Crew totals: about $525 to $925. Add about $50 to $70 of orchestrator time per stage (8 stages; W-V0a and W-V0b share one). All in: about $0.9k to $1.5k.

### W-V0: the landing (two orchestrator PRs, not a crew loop)

**Scope:** bring Viewfinder e53a047 onto main, unchanged in behaviour. Delete the Darkroom. Re-point the checks, CI and harness core. Add the engine counters and the test gating, so W-V1's gate works. Record the Lighthouse baseline for the budgets. The binding checklist is `C:\Users\Aaron\Documents\GitHub\portfolio-evidence\research-reset\2026-10-29\plan\w-v0-checklist.md`; this is its summary.

**Owns (one-off, both parts):** `src/**`, `public/**`, `assets-src/**`, `tests/**`, `scripts/build/**`, `scripts/check/**`, `.github/workflows/**`, `package.json`, `package-lock.json`, `astro.config.mjs`, `.size-limit.cjs`, `playwright.config.ts` (created; it does not exist on main), `content/awards.json`, `content/worlds.json`, `content/tokens.json` (outputs list only).

**W-V0a: land, delete, re-point** (Sonnet worker, medium; about $15-25):
1. Tag main `darkroom-final` at its pre-landing SHA, and run `backup.py` first.
2. `src/concept/**` from e53a047 lands as `src/evf/**` (git mv). `src/pages/index.astro` is the concept's. The build matches e53a047's at five checkpoints (intro at rest, raise end, frame 3, open, honours) at 1440 × 900 and 390 × 844: pixel diff at most 0.5%. **Deterministic by method:** e53a047 is built in a fresh scratch worktree (never in `portfolio-site.wt/concept-viewfinder`). Both builds run under the same Playwright init script: `Math.random` replaced by a fixed-seed PRNG, and time driven by Playwright's clock API to each checkpoint. The clock readout is masked. First, two runs of e53a047 against each other must differ by 0.1% or less; any region that still varies (film grain, the roaming spot meter) is masked in both and listed in the PR.
3. Everything in D-049's code list is deleted. `src/layouts/Base.astro` is trimmed to the head, the noindex switch and the skip link, and renamed `Site.astro`; `Text.astro` goes. `src/pages/404.astro` becomes a minimal static page in the new tokens. The favicons stay until W-V4.
4. `package.json` keeps only what is used: astro, gsap, ogl, both fontsource packages, and the dev tools (sitemap, check, typescript, sharp, playwright, axe, lighthouse, size-limit). deps.md has a row for each new one.
5. `npm run check` is green:
   - lint: the "one requestAnimationFrame in src/" rule becomes a file allowlist (`src/evf/gl/engine.ts`, `src/evf/main.ts`); W-V3 narrows it to the engine only;
   - css-lint: fix the 10 findings (replace 100vw with inset, 100% or container units). The only allow-listed rule is `html.js body { overflow: hidden }`, by name;
   - ph-gate: the OWNER_NAME marker in the `.ph` form;
   - size-limit: groups for critical JS, engine, total JS, CSS and HTML, at the budgets-v2 hard caps. The HTML check has a negative control;
   - media-caps (new, `scripts/check/media-caps.mjs`, wired into `run.mjs`): budgets-v2's per-class image, poster and LQIP caps on `dist`, read from the budgets block. It passes with no media and has a negative control. W-V1 brings the media;
   - stacking: retired;
   - tokens-determinism: the new outputs list;
   - ownership: the new globs;
   - `astro check` and deps.
6. Harness core re-pointed to `/`: console (fails on any error, `console.assert`, `GL_INVALID*` and `CONTEXT_LOST*`; #84), overflow at 320 px, contrast, keyboard, flash (an empty capture fails), and axe. The retired harness parts (with `idle`) and their CI steps are deleted together.

**W-V0b: counters, gating, smoke, baseline** (Opus builder, xhigh; about $35-65; starts after W-V0a merges):
7. Engine frame counters per channel (scene, composite, eyepiece, readback; #92) and `window.__vf` attach only with `?vf-test` (D-055). A unit test checks both ways. The idle check is rebuilt on these counters; it asserts only what e53a047 meets, and W-V3 tightens it to D-053.
8. A Playwright state-machine smoke in Chromium and WebKit: boot, intro, raise, go to frame 3, open, close, honours, contact, lower. 0 console errors.
9. The Lighthouse baseline on `/`: 5 runs mobile and 5 desktop, under R1 to R5, saved to `portfolio-evidence/v2/baseline/`. A busy host means "blocked (host)", recorded, and it is retried in the owner's quiet window. It does not block the merge.

### W-V1: the project view and the film prints (#21; the first crew)

**Scope:** `/work/<slug>/` as a real static page, opened in-app from the EVF with history. Content model v3 and the image ladder. Flux's film prints, sized by each image, in the roll. Playback (lightbox). Phone Back fixed. Full spec: v1 as posted on #21 (`C:\Users\Aaron\Documents\GitHub\portfolio-evidence\v2\specs\wv1\spec-v1.md`; the planner's draft was `research-reset\2026-10-29\plan\first-crew-spec.md`). Starts only after W-V0a and W-V0b have merged.

**Size:** about 2,200 changed lines, tests and fixtures aside (16 rows; the spec refuter's count; 1,500 was too low). If round 1 is over 2,500 or shows it will not fit, the orchestrator moves A10 and A11 (playback and video) into a W-V1b slice with jury row J4, and W-V1 keeps J1, J2, J3 and J5.

**Owns:**
- `src/pages/work/**`, `src/pages/index.astro` (the `#proj` container markup only), `src/layouts/**`;
- `src/components/project/**`, `src/components/print/**`;
- `src/evf/project/**`, `src/evf/router.ts`, `src/evf/style/{project,print}.css`;
- `src/evf/main.ts` and `src/evf/style.css` (only to move the project code out, wire the router and deep links, set the HUD print counter and `engine.sway` while open); `src/evf/testhooks.ts` (additions only); `src/evf/layout.ts` (the open mode only); `src/evf/data.ts` (the project media fields only);
- `src/lib/prints/**`, `src/lib/content/**`;
- `scripts/build/images.mjs`, `scripts/build/media-fixtures.mjs`; `astro.config.mjs` (only to hook the fixtures into the build);
- `.size-limit.cjs` (the `/work/` rows only); `.github/workflows/check.yml` (the w-v1 test step only); the media caps themselves are W-V0's `media-caps` check;
- `content/projects.json` (placeholder media entries only), `content/README.md`;
- `tests/w-v1/**`, `tests/unit/{prints,content}/**`;
- `package.json` (scripts and deps), `package-lock.json`, `docs/agents/deps.md` (rows only).

**Acceptance (short form; the spec is binding):**
1. Static `/work/<slug>/` pages, complete without JS.
2. In-app open and close with pushState and popstate; deep links; focus returns to the opener.
3. Content model v3 and its validation.
4. The image ladder and its byte caps.
5. The print look.
6. The print size rule, unit-tested.
7. The layout on desktop and phone, with overflow 0 and CLS 0.
8. Prints expose in order.
9. Focus and dim, with the AF brackets.
10. Playback.
11. Video prints.
12. Phone Back works on the first tap.
13. Calm, no-WebGL and no-JS paths.
14. The engine is idle in the roll.
15. Budgets.
16. Tests.

**Jury rows:** the open-to-roll arrival; the roll at rest as one curated set; the focus brackets and dim; the playback Flip; the blend's coherence.

### W-V2: the honours display (#22; also #17, #88, #52)

**Scope:** D-043 in full. The engine's honours pass, the physics port, the per-project row, the honours section and `/honours/`, the fallbacks, and context-loss restore for the whole engine.

**Owns:** `src/evf/gl/**`, `src/evf/honours/**`, `src/components/honours/**`, `src/pages/honours/**`, `src/pages/work/[slug].astro` (the honours slot only), `src/pages/index.astro` (the honours section markup only), `src/evf/{scenes,data,layout}.ts` (the honours parts only: delete scene kinds 1 and 2, change `honourScene`, link honours to projects), `src/evf/style/honours.css`, `src/evf/style.css` (only to move the honours rules out), `src/evf/main.ts` (only to move the playback code out), `src/lib/content/**` (the honours link only), `tests/w-v2/**`.

**Acceptance:**
1. One extra pass, only when an honour is within one viewport. With none, the composite draws straight to the screen, and the honours channel counts 0 frames.
2. The glass and medal match D-043's optics. Flux's constants are unchanged. Unit tests pin the settles: the medal settles face-on within 4 s of a click, and the glass tilt settles within 1 s.
3. The backdrop is the linked project's own frame scene, drawn in the anchor rect. Unlinked honours use the all-tints light bars. No film tint. The metal tint comes from `metal`.
4. The per-project row appears after the prints only when the project has honours. One award and one medal at a time; Prev and Next; a DOM caption with typed placeholders; a Push button (Enter or Space).
5. The honours section shows one honour per frame, the object about 60% of the frame's height. "From Project NN" opens that project. `/honours/` deep-links in without the intro. Scene kinds 1 and 2 and their shader code are deleted.
6. Anchoring: the objects stay within 1 px of their DOM anchor under wheel, touch, keys, resize and an 80 px toolbar collapse, in Chromium and WebKit (#52, re-scoped). No layout reads per frame.
7. Calm: a static tilt. Touch: a tap pushes, with a slow auto sway. No WebGL: designed CSS silhouettes. No JS: the honours lists are in the document.
8. Context loss (W-F-m3's lesson): the CSS fallback shows at once. On restore, programs, targets and textures rebuild, and a visible frame renders within 1 s. Never black. Tested with `WEBGL_lose_context` in Chromium and WebKit. A WebKit resize or realloc keeps the GL frame (#88).
9. The governor scales the pass (half-res refraction under quality 0.75). The 4x CPU floors hold on the honours section.
10. The engine chunk stays within its cap (estimate +5 to +7 kB gz).

**Jury rows:** the glass reads as glass that bends the work; the medal's hang and push feel bouncy yet firm; the per-project row is a memorable placement, not a badge; the honours section is memorable; the blend's coherence.

### W-V3: the EVF and the gallery (#20; also #18)

**Scope:** real media in the frame, the jury's round-2 open items, life at rest, one motion source, one ticker, and the rest of the main.ts split.

**Owns:** `src/evf/**` except `src/evf/project/**` and `src/evf/honours/**`; `src/pages/index.astro`; `src/components/{intro,evf,contact}/**`; `content/tokens.json` (motion tokens) and its generated outputs; `scripts/check/lint.mjs` (the ticker and duration rules only); `tests/harness/idle/**` (the D-053 thresholds only); `tests/w-v3/**`.

**Acceptance:**
1. A "photo" scene kind: a project with a cover, or a media entry marked hero, shows it in the frame at its own aspect (letterboxed, never stretched). Focus comes from `focus`, with rack, depth of field, exposure, peaking and the dial. The meter and histogram read it. Placeholder projects keep the test subjects.
2. The preloader's real tasks include decoding and uploading the first frame's cover.
3. On phones, vertical and horizontal swipes over 60 px on the frame both advance.
4. The index row at 390 px: every entry reachable, with a visible cue (an edge fade and the count), scroll snap and 44 px targets.
5. Life at rest (D-053): with no pointer, the intro moves at least 0.3% of pixels, and the frames at rest have a median of at least 0.3%. All of it stops under calm, in a hidden tab, and after 60 s without input.
6. At 4x CPU the raise's worst frame is 100 ms or less as the target, and 200 ms at most as the hard cap, as in budgets-v2 (round 2: 150 ms).
7. One motion source (#18): the durations and eases come from `content/tokens.json`. Lint fails a literal duration in `src/evf` outside `motion.ts`.
8. One ticker: requestAnimationFrame appears only in `src/evf/gl/engine.ts`, driven by the GSAP ticker. Lint enforces it.
9. main.ts is split into store, input, `hud/`, intro and raise, with one store and no module-level mutable state outside it. The state-machine suite passes unchanged.
10. The film dial uses plain descriptors; "Chrome" is renamed (D-052).
11. A forced quality drop in WebKit keeps a visible frame (#74's lesson).

**Jury rows:** the intro is fully impressive, at rest too (benchmark points 4 and 9); the focus pull and the flick; the photo frame reads as the work; the HUD is legible and original; the blend as a whole.

### The content step (#32; owner plus orchestrator)

- **The owner supplies:** the real name and the one line; which projects, and each one's title, role, year, blurb, body, tools and links; the media, at source resolution; the order; and each award and medal (title, event, placement, year, metal, a photo if they have one, and the project it belongs to, if any).
- **The orchestrator:**
  - writes `content/owner-facts.md` first (TO CONFIRM, then CONFIRMED with the date and how);
  - then the JSON;
  - puts the originals in portfolio-assets `media/<slug>/`;
  - runs `images.mjs` (and ffmpeg for video, a free build tool recorded in deps.md);
  - commits the ladder and `media.json` (D-056);
  - removes the placeholder media entries the real ones replace;
  - runs validate and the byte caps.
- **One content PR per batch.** The owner may send material at any time. A content PR lands between crews, never during a crew's round.
- **No invented facts.** Anything not supplied stays a visible typed placeholder.
- **The owner's checklist:** `portfolio-evidence/v2/sidework/2026-11-16/content-intake-kit.md`.

### W-V4: floors and performance (#24; also #26, #82, #79's rest)

**Scope:** the floors in docs/agents/north-star.md on real media, the perf pass, meta for sharing, and the 404.

**If no real media has arrived:** the perf rows run on the fixtures, rendered at representative real sizes (phone shots at 1170 × 2532, desktop shots at 2560 × 1440, one 720p loop clip). Those rows are marked "provisional" and re-run in the content PR that brings the media. Go-live does not wait for them.

**Owns:** `src/**` (only while no other W crew is active), `scripts/build/og/**`, `public/*.{ico,svg,png}`, `tests/w-v4/**`.

**Acceptance:**
1. No WebGL: every beat is complete and designed.
2. No JS: every page is complete, and nothing is hidden without JS.
3. WCAG 2.2 AA: axe 0 on every route and state; a keyboard path for every action; forced colours and `prefers-contrast`; the wheel lock applies to the frame only, never to the document; an NVDA transcript of the full path.
4. Reduced motion: an inventory of every motion, each with a live calm path, tested.
5. Phone: the whole site at 390 × 844, 320 × 640 and landscape.
6. Perf: every host-independent budgets-v2 row on real media (the byte caps, the media caps, CLS from a deterministic trace, the engine counters). TBT and the 4x CPU floors are measured when convenient with a host-suspect flag and bind at the one pre-G3a quiet-window set (D-059).
7. Meta: a title and description per page from content; canonical; an OG image per project (1200 × 630, built from its first print); JSON-LD Person only once the name is confirmed. noindex stays on every page with a placeholder. The sitemap follows D-013.
8. A 404 page and favicons in the site's own language. No `[ ]` monogram.
9. `?vf-test` hooks are absent without the parameter.

**Jury (2 rows):** the no-WebGL and calm paths are beautiful, not merely working; the phone composition.

### W-R: hosting (#12)

**The first publish is done (D-063, 2026-12-01):** the placeholder build of main went out at the root with `publish.ps1 -NoManor`, early. **W-R still owes:** the release script and the build-sha meta (`scripts/release/`), a link check that covers srcset and CSS, one Lighthouse run on the live site, and the written rollback (b9c2b60 is the point to return to).

**Scope:** option A (D-047), approved by the owner 2026-11-15 (D-061): W-R runs the fork's publish.ps1 once, the only exception to the fork's pause. It asks the owner only if the live Pages source does not match publish.ps1.

**Preflight (read-only, 2026-11-17):** `portfolio-evidence/v2/sidework/2026-11-16/hosting-preflight.md`. Pages is legacy, served from gh-pages `/`, so publish.ps1's push goes live. Run it with `-NoManor -SiteDist <release dist>`: its default SiteDist does not exist and would republish the old landing page. Record the gh-pages head (b9c2b60 then) for rollback; a rollback is a second push, which D-061 does not name.

**Acceptance:**
1. The live Pages source is checked (`gh api .../pages`) and recorded.
2. `scripts/release/` builds `dist` with a `build-sha` meta and runs the link check.
3. The fork's `publish.ps1` composes `/` = this `dist`, leaving `/manor/`, `/play/` and `/arcade/` as they are, with a normal push.
4. The live site serves that SHA. Every placeholder page carries noindex. The sitemap excludes them. `/manor/` loads and `/play/` redirects. The root 404 is the portfolio's. 0 broken links. One Lighthouse run on the live site.
5. Rollback is written down: re-run publish with the previous `dist`.

**Jury:** none.

### G3a and go-live hidden from search (D-013)

1. **The one binding timed set (D-059)** on main, in one owner-given quiet window, under R1 to R5: the Lighthouse baseline (5 mobile and 5 desktop runs, taken in this same window), mobile TBT (10 runs), and the 4x-CPU frame and long-task rows. Its misses become G3a must-fix items.
2. **The full gate** on main: Chromium, WebKit, phone, calm, no-WebGL and keyboard.
3. **The owner's review** on the preview (:4400), with a one-page checklist: the intro, the raise, every project with its prints and honours, the honours section, contact, the phone and the calm path. The G3a questions follow.
4. **Must-fix:** at most one small crew round (W-V5, cap 1 code round).
5. **Go-live:** W-R publishes. Every page that still holds a placeholder stays noindex and out of the sitemap. Once a page's placeholders are all replaced, a later PR lifts its noindex (D-013).

### After launch
- The owner gives design feedback on the live site (memory: owner-feedback-after-live); collect the small defaults for that review.
- Watchlist #65.
- Lift noindex page by page as content lands.
- Hosting B or D if the owner wants it.
- The game track (the fork, the Manor) resumes only when the owner says so.

## What carries over from main, and what retires

| Area | Keep or adapt | Retire |
|---|---|---|
| Content | `projects.json`, `honours.json`, `profile.json` and `owner-facts.md` (kept; v3 is additive, D-042); `tokens.json` and the generator with its determinism test (adapted: new palette, Manor outputs dropped); `src/lib/content` types and validate (adapted) | `awards.json`, `worlds.json` |
| Build | `scripts/build/images.mjs` (adapted: the ladder, `media.json`); `tokens.mjs`; `astro.config.mjs` (site, static, trailingSlash, sitemap with its noindex filter, the chunk manifest for size-limit, the empty-sitemap fallback; drop the Manor and arcade NEVER_INDEXED paths and the seams hook) | `scripts/build/{glb,posters,fonts}`, `assets-src/3d`, `public/{models,posters,fonts}` |
| Code | Viewfinder's `src/concept` as `src/evf`; the layout's head, noindex switch and skip link (as `Site.astro`) | The whole Darkroom `src` (D-049): stage, gl, sections, components, motion, styles, sound, teststrip, bench pages |
| Checks | deps, lint (adapted), css-lint (adapted), ph-gate, size-limit (re-pointed), tokens-determinism, ownership, astro check, budgets.cjs (schema 2) | stacking; h:spring; the w-c13, w-s1 and w-s2 steps |
| Harness | lib, console, overflow, contrast, content, keyboard, flash; the unit tests of surviving scripts (size-groups, tokens, console-allow, crew-lighthouse, hostload) | drift, gpu, swap, counters, spring; idle (replaced by W-V0b's counters-based check); tests/w-f stage, pregl, fonts and m2; tests/w-c13, w-s1, w-s2 |
| Fleet | `scripts/fleet` (lane, hostload, perfq, waitfor, build-once, cost-line), `crew.mjs`, `serve-dist.mjs`, the lean loop (new evidence root, new extra-pass globs), the issue and PR templates | the `wfm3` and `ws2` config entries (history in git) |
| Docs | PROTOCOL.md, `blocks/*`, `refs/*`, owner-voice, LICENSE, CONTENT-LICENSE, `concepts/viewfinder.md` (add the blend notes) | Archive `docs/direction/{creative-direction,front-door-plan,fx-playbook,darkroom/}` under `docs/direction/archive/` |

**Removing the Darkroom** happens once, in W-V0, after the `darkroom-final` tag and the backup. Git history keeps everything. No crew re-adds a retired path.

## Hosting

- **Today:** the game repo (derprito64bit.github.io) owns Pages. Its `scripts/fork/publish.ps1` (run by hand) composes the root from `../portfolio-site/dist`, plus `/manor/`, `/play/` and `/arcade/`. It also has a manual `web.yml` that deploys through "GitHub Actions" Pages. Which source is live is not yet known.
- **The plan (D-047): option A at go-live.**
- **Approved (D-061, 2026-11-15):** the one-off run of the fork's publish script at go-live; nothing else in the fork changes.
- **Does not need the owner:** checking which Pages source is live. The orchestrator reads it with `gh api` (read-only) before W-R. If it is the Actions source, publish.ps1's gh-pages push would not go live; then W-R asks the owner which path to use.
- **After launch, owner calls only:** a repo rename (B), a token secret (C) or a paid domain (D).

## W-F-m3's disposition (D-050)

- **Dropped as a crew.** Its code half fixed the old GL stage, which is deleted.
- **Dropped items:** context-loss items A1 to A3, B, C and D1 to D4; perf rows 40 and 45; S1, S2 and S6; the camera and prints one-off globs; ctxloss-unrestored-develop-blank; m1-prerange-stacking; swup-arrival-prints; view-param-after-back; toggle-height-snap; list-title-offset-d2; webkit-governor-long-walk; home-html-delta; the deferred W-S2 TBT; and, as moot, glbytes-helper-split (the GL cap is retired) and w-s2-probes-outside-tests (the W-S2 tests are retired).
- **Into W-V0:** the console gate (#84) and flash-harness-zero-frame (W-V0a); the home HTML check with a negative control (W-V0a); the engine frame counters (#92) and the idle check, rebuilt on D-053's counters (W-V0b).
- **Into W-V2:** "a lost WebGL context restores to a visible frame, never black".
- **Into the v2 queue, each with a done-when line:** the lint AST check; run-mjs plant fixes; hostload MsMpEng; the reaper nits; the blender_gpu nits (fork, paused).
- **Gate:** mobile TBT on a clean set, before G3a only, in the one quiet-window set (D-059 dropped the W-V1 approval-candidate run).
- **Docs items (W-V0a):** budgets.md R2 and R4 wording and the HTML byte row are written by the orchestrator in W-V0a, when the Darkroom rows retire. The plan's docs PR (#105) does not change them; the HTML byte row stays marked "Retired at W-V0" until then.

## The queue (#91) disposition

#91 closes with "Superseded by PLAN v2 and the Follow-up queue (v2)". The orchestrator opens "Follow-up queue (v2)". It uses the same rule as before: anything not a must-fix goes there with a done-when line.

| Action | Issues |
|---|---|
| Close, label `status:retired-by-reset`, with a one-line note | #98, #89, #85, #80, #76, #75, #74, #70, #57, #19, #16 |
| Close as merged | #25 into #21 (W-V1 carries hover, press and focus); #15 into #21 |
| Close when the plan lands | #91 (v2 queue); #11 closes with W-V0b's PR |
| Retitle and relabel | #21 "W-V1: open-project view with film prints" (`needs:w-v1`; carries #79 and #78); #22 "W-V2: honours display (Flux award and medal)" (`needs:w-v2`; carries #17, #88 and #52); #20 "W-V3: Viewfinder gallery and frame" (`needs:w-v3`; carries #18); #24 "W-V4: floors and performance" (`needs:w-v4`; carries #26 and #82); #32 "Content step v2" (drop @types/three; awards.json becomes honours.json); #84 and #92 into W-V0 |
| No change | #101 (open until live), #65 (mark GSAP and OGL done), #12 (W-R) |
| Remove stale labels | `needs:W-F`, `needs:W-C13`, `needs:W-C14`, `role:W-F` on re-scoped issues |

## Owner questions, at the right stage

- **Now, with the plan: answered on 2026-11-15 (D-057 to D-062).**
  1. confirm budgets-v2: confirmed (D-057), fonts raised to 200 kB in 4 files (D-058);
  2. the real name and the one line: the name was answered on 2026-10-29 (Aaron Chen, `content/owner-facts.md`); the one line is still open, a visible placeholder until given;
  3. hosting option A's one-off publish run: approved (D-061);
  4. what media to expect, and which project each honour belongs to: the video rules stand as proposed (D-057); the material itself and the honour links come at the content step;
  5. a quiet PC window for the timed sets: one window before G3a (D-059).
- **Open (2026-12-01): republish after each merged stage?** The placeholder site is live (D-063). Default: publish only when the owner asks.
- **At the content step (material, not questions):** the facts themselves, the order, and the media files. Default: the placeholders stay visible.
- **Asked later, at G3a, with defaults:** approval to go live (default: go-live waits for a yes); whether any page with real content may be indexed yet (default: stay noindex); the default film-dial setting (default: Standard). These do not count against the five now.
- **Retired questions:** the camera and print composition, the strap, the phone opening, the 4.7 s opening trim, the GL budget, the warp location, and hiding Lens and Look. The old design they belonged to is gone.

## Paths and tools
- **Repo:** `C:\Users\Aaron\Documents\GitHub\portfolio-site`. Crew worktrees go in `C:\Users\Aaron\Documents\GitHub\portfolio-site.wt\` (`node scripts/crew.mjs open <id>`).
- **Evidence (private repo):** `C:\Users\Aaron\Documents\GitHub\portfolio-evidence`.
  - `loop-audit/`: the old (pre-lean) template and check.js, kept as history; the review and its scripts;
  - `runs/<crew>/`: launched crew-loop files and their continuations; `specs/<crew>/`: each versioned spec and its meta.json;
  - `runs/`, `research-*`, `status/`;
  - `orchestrator-tools/2026-10-27/`: `round-watch.mjs` (wakes the orchestrator when a round is judged, with its cost line), `judged.mjs` (one round's verdict, rulings, must-fix and queue), `quiet-watch.mjs` (waits for a quiet host); `2026-10-13/` holds the earlier helpers.
- **The lean crew loop:** `scripts/fleet/loop/` (README, `crew-loop.js`, `crew-config.json`, `launch.cjs`, `prior-from-journal.cjs`, `crew-loop.check.cjs`; `--self-test` runs in CI). Shared tools in `scripts/fleet/`: `waitfor.mjs` (waits of 270 s or less), `build-once.mjs` (one build per SHA in `portfolio-site.wt/_builds/`), `perfq.mjs` (the detached perf queue), `cost-line.mjs`.
- **CI** (`.github/workflows/check.yml`, two jobs in parallel since #131; a run takes about 12.5 min, against 31 for the one job before):
  - `check`: every check, the units, the harness on `/`, the smokes, idle, the crew-loop self-test and `test:w-v1-dist`. Timeout 25 min; about 10 min measured;
  - `w-v1`: a matrix over chromium and webkit (fail-fast off), each running the W-V1 browser suite for its engine. Timeout 30 min; about 12 min each;
  - an apt .deb cache holds Playwright's system deps (a slow apt mirror had stalled two runs). On a cache miss a job can still stall (#106 comment 6969424785, item 5).
- **Assets (private repo):** `C:\Users\Aaron\Documents\GitHub\portfolio-assets`, which holds the X-T5 Blender sources and the QC studio.
- **Lanes and host:**
  - `scripts/fleet/lane.ps1` (perf and blender lanes; tools that aren't crews acquire with `-StaleMinutes 100000`);
  - `scripts/fleet/hostload.ps1` (prechecks, budgets R1-R5);
  - `C:\Users\Aaron\Documents\GitHub\project.ion\scripts\fork\reap-browsers.ps1` (`-List` or `-Kill` after workflows).
- **Blender:** GPU only (RX 6700 XT, HIP) through `project.ion\scripts\fork\blender_gpu.py`.
- **Backup:** `python C:\Users\Aaron\Documents\GitHub\portfolio-backup\backup.py`, run at every stage stop.
- **Preview:** `C:\Users\Aaron\Documents\GitHub\portfolio-preview\preview.py`, serving main on :4400 and the newest crew PR on :4401.
  - The direction-reset concepts: `portfolio-preview\concepts_serve.py` (a chooser on :4420; builds on :4421 to :4423 from each concept worktree's `dist/`).
  - The owner wants to watch the build live (memory: owner-watches-build-live), so start it when a crew stage starts.
  - Skip it if the PC is low on memory; it was stopped for that reason on 2026-10-09.
  - It rebuilds only while the perf lane is free.
  - It stayed off during W-S2: the PC had 1.5 GB of 32 GB free.
  - **Private build-log page:** https://claude.ai/artifact/Efsd1kBsB5xQDHRR3gTtdF. Update this artifact (pass it as `url`, read it first) at milestones: crew round end, merge. The source is `portfolio-evidence/buildlog/page.html` plus `make_page.py`, which embeds `media/*.json` shots. Read its comments.

## Standing rules
- **Never SendMessage or TaskStop a workflow's agents**; doing so spawns duplicates. Amend the issue or PR, or relaunch from a continuation.
- **Crews push their own branches.** If a push is refused, the orchestrator pushes it as a fast-forward.
- **Merge** when the PR is approved and `gh pr checks` is green. The owner has granted full git and GitHub permission.
- **Nothing heavy while the perf lane is held.** Reap browsers after every workflow.
- **A ruling reaches a crew agent only if it is posted before that agent starts.** The crew prompt reads Orchestrator comments at its start; a re-read at every checkpoint is a queued tooling fix (#91 comment 6476370307, item a). So a ruling posted after a round's crew starts reaches only the next round.
- **Every agent gets an explicit model, `opus` or `sonnet`.** None inherits the session model (W-V1's first launch did, on Fable).
- **The Workflow tool loads a script only from inside the working directory.** Copy the launch file there, byte for byte, before running it.
- **Tests wait on the landed state, never on frame time.** A read that depends on frame time (a fixed sleep or a single-frame read) is flaky on CI's WebKit and software GL. Wait until the end state holds and keep the assertion, with no retry wrapper and no weaker bound (215855d, 191547d, 92a9f5a). Full-size GL rows belong to the reference host; CI runs GL at G1 only.
- **After a workflow that adds tests, check each CI job's time against its cap.** Before the fix pass split it, the one CI job took 31 of its 35 minutes.
- **The owner's to-do list** is `C:\Users\Aaron\.claude\user-todo.md`, and every reply ends with it (global CLAUDE.md).
- **Read-only concept worktrees.** `portfolio-site.wt/concept-*` stay as references until go-live. Crews read Flux's code there (`concept-flux/src/concept/flux/`) and never build into it.
- **No content through innerHTML** (D-055). No retired path comes back (D-049).
- **Placeholders stay visible** until the content step replaces them. Fixture media is generated, labelled and never committed (D-045).
