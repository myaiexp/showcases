# Shared stage lifecycle and controls core Implementation Plan

**Goal:** One library-agnostic stage lifecycle (`src/stage/lifecycle.ts`) and one set of
full-view control builders (`src/ui/controls.ts`). Every package's `shared/stage.ts` and
`shared/controls.ts` is rebuilt on them, with no example file's call shape changing.

**Architecture:** Spec: `docs/plans/2026-11-29-shared-stage-core-design.md`; its
"Decisions" and "Semantics" sections are binding.
- The core has one behaviour. Packages compose it, keeping package-specific members (`own`,
  `say`, `ghost`, loop wrappers, `cycle` variants) in their own `stage.ts`.
- Per-package `controls.ts` files become adapters that keep their exported names and
  argument orders and render the core's DOM.

**Tech Stack:** TypeScript, Vite, vitest (`// @vitest-environment happy-dom` pragma),
caxi for the cards regression check.

---

## Migration checklist (every Task 4–13 package)

Run for each package in the task, in this order.

1. **Baseline.** Run the cards check before editing (`cards-check.sh`, below). Save it as
   `<scratch>/cards/<pkg>.before.json`.
2. **Stage.** Rebuild `packages/<pkg>/shared/stage.ts` on `createLifecycle`:
   - `label` is the package's current error-log label. `parent` is `ctx.signal`, passed
     before any `await`. `onError` is the package's caption/`fail` reporter where it has one.
   - Delete the local Sets of timers, intervals and waiters, the `disposed` flag, the local
     `STOPPED`, and the hand-written `every`/`after`/`wait`/`onDispose`/`dispose` bodies.
     Forward the stage's members to `life`.
   - Owned things and wrapper removal go in one `onDispose` callback registered first, so
     they run last as they do today. A cleanup-order dependency the package had (read its
     current dispose) is kept and commented.
   - `export { STOPPED } from '@/stage/lifecycle.ts'` wherever a local one was exported.
     Re-export files (infographic `cycle.ts`, tippy-js `ghost.ts`, d2 `engine.ts`) point
     at the core.
   - Script helpers (`play`, `repeat`, `script`, `cycle`) run through `life.play` and
     `life.wait`.
3. **`wait` rule** (dotlottie, party-js, mosaic-vgplot, fabric, paper-js, leafer-ui):
   ```
   rg -l 'stage\.wait\(' packages/<pkg>/examples
   ```
   - For every hit, check whether the wait runs inside `repeat`/`script`/`play`/`cycle`.
   - If all of them do, the package converges on the core's rejecting `wait`.
   - Otherwise, use the never-settling adapter from the spec, with a comment naming why.
4. **Controls.** Rebuild `packages/<pkg>/shared/controls.ts`, and any panel builders, on
   `src/ui/controls.ts`:
   - Same exported names, argument orders and return types.
   - Pass the stage's `signal` where the builder has one.
   - Keep library-specific builders listed in the spec.
5. **CSS.** Read the package's CSS for selectors that target the old control DOM
   (`label span`, `label > input:first-child`, `input[type=text]`, `.btn`, `output`).
   Rewrite what the new shape breaks, and drop rules `src/ui/controls.css` now covers.
6. **Types and tests.** Run `pnpm check:pkg <pkg>`, always with explicit names.
7. **After.** Run the cards check again into `<pkg>.after.json`, then run
   `cards-compare.ts before after`:
   - No status may get worse: OK→EMPTY, OK→THROW, a new CLEANUP-THROW.
   - No new error lines (a new unhandled rejection counts).
   - Fix anything that gets worse before reporting.
8. **Full view.** Take one `caxi screenshot` of the full view of an example with controls
   (`#/<pkg>/<slug>`) and read it: controls render, aligned, values shown.
9. **Report, don't commit.** The orchestrator commits each package.

`<scratch>` is `/tmp/claude-1000/-home-mase-helm-worktrees-showcases-800997f4/800997f4-a7be-4919-85f1-dd949843e99c/scratchpad`.

Card window for steps 1 and 7: `&limit=24`, plus `&slugs=` listing every example whose
`main.ts` uses `wait`, `cycle`, `play` or `repeat` (max 24 more). Both runs use the same
query string.

---

### Task 0: Cards check tooling [Mode: Direct]

**Files:**
- Create: `<scratch>/cards-check.sh`, `<scratch>/cards-compare.ts` (session tooling, not committed)
- Run: `pnpm dev` in the worktree in the background (one server shared by every agent)

**Contracts:**
- `cards-check.sh <baseUrl> <pkg> <query> <out.json>`:
  - opens `/dev/cards.html?pkg=<pkg>&keep=4<query>` in caxi;
  - records `unhandledrejection`, `error` and `console.error` into `window.__errs`;
  - polls until `__cards.done` settles (15 min cap), runs `__cards.unmount()`, waits 1 s;
  - writes `{ results: [{slug,status,error?}], errors: string[] }`;
  - then runs `caxi stop`.
- `cards-compare.ts <before> <after>`: prints per-slug regressions and new error lines; exits 1 if any.

**Verification:** run it on `cosmos-gl` with `&limit=4` and read the JSON.

### Task 1: Lifecycle core [Mode: Direct]

**Files:**
- Create: `src/stage/lifecycle.ts`, `src/stage/lifecycle.test.ts`

**Contracts:** exactly the spec's `Lifecycle` / `LifecycleOptions` / `STOPPED` / `isStopped`
signatures and semantics.

**Test Cases** (fake timers; rAF stubbed in happy-dom):
- `every` runs on each tick with i = 0,1,2…; stops after dispose; the returned cancel stops it.
- `every`/`after` registered after dispose never run; their cancel is a no-op.
- A throwing `every` callback calls `onError(err, 'timer')`; the interval keeps running.
- Without `onError`, errors go to `console.error` with the label prefix.
- `wait(100)` resolves after 100 ms. Pending on dispose: rejects `STOPPED`. Called after dispose: rejects `STOPPED` at once.
- `frame` passes increasing `t` and `dt` in seconds. A throw stops that loop (no second
  call) and reports once. Its cancel stops it. Dispose cancels it.
- `play`:
  - an async script rejecting `STOPPED` is silent;
  - one rejecting `Error` after dispose is silent;
  - one rejecting `Error` before dispose calls `onError(err, 'script')`;
  - a sync throw is reported too.
- `onDispose` runs in LIFO order. A throwing callback is reported and the rest still run.
  One registered after dispose runs at once. `disposed` and `signal.aborted` are true inside
  callbacks.
- `dispose` twice runs callbacks once.
- A `parent` abort disposes. An already-aborted `parent` disposes during `createLifecycle`.
- `isStopped(STOPPED)` is true; `isStopped(new Error())` is false.
- A settled `wait` is gone from the pending set: settle one, dispose, and its handlers don't run again; no throw.
- `frame` `dt` is unclamped: a 2 s gap gives `dt === 2`.
- An async caller: `createLifecycle({parent})` and then an `await`, with the parent aborted
  during the await. Disposed after the await.
- `every` disposed in the same tick its interval fires: `fn` isn't called.

**Verification:** `build-lock vitest run src/stage`.

### Task 2: Controls core [Mode: Direct]

**Files:**
- Create: `src/ui/controls.ts`, `src/ui/controls.css`, `src/ui/controls.test.ts`

**Contracts:** the spec's `button`/`slider`/`toggle`/`select`/`color`/`text` and `Control<V, E>`.

**Test Cases:**
- slider DOM is `label.ctl > span.ctl-name + input[type=range] + output`, with min, max,
  step and value set. The output shows `0.25` for step 0.05 / value 0.25, and `3` for
  step 1 / value 3. Step 0.00001 is capped at 4 decimals. A custom `format` is used.
- `select` with a `value` matching no option selects the first option.
- Typing in the slider (dispatch `input`) calls `onInput(number)` and updates the output.
- `set(v)` updates input and output and does not call `onInput`.
- toggle DOM is `label.ctl > input[type=checkbox] + span.ctl-name`. `change` calls
  `onChange(boolean)`; `set` doesn't.
- select with object values `{value: {n:1}, label:'one'}` calls `onChange` with the same
  object reference. The initial `value` is selected by identity. Without `value`, the first
  option is selected.
- button is `button.btn[type=button]` with the label text; a click calls `onClick`.
- color and text: DOM shape. text `on: 'enter'` fires only on the Enter key; `'change'` fires on change.
- An aborted `signal` stops every handler firing.
- Elements are created with `bar.ownerDocument`: a bar inside a second happy-dom `Document` gets children from that document.

**Verification:** `build-lock vitest run src/ui/controls`

### Task 3: Scaffold, docs, first whole check [Mode: Direct]

**Files:**
- Create: `scripts/new-package/starter.ts` (`starterStage(slug): string`, `starterTraps(npm): string`, `classPrefix(slug): string`)
- Create: `scripts/new-package/starter.test.ts`
- Modify: `scripts/new-package.ts` (writes both starter files into `shared/`)
- Modify: `docs/pattern.md` (shared-stage paragraph → the core, its semantics, controls)
- Modify: `docs/package-rules.md` (entries that describe a package's own `wait`/`STOPPED`/timers)
- Modify: `CLAUDE.md` only if a line it carries becomes false

**Contracts:** the starter `stage.ts`:
- is under 80 lines;
- has a one-line header;
- exports `createStage(el, ctx, opts)` returning `{ root, bar, preview, signal, disposed,
  every, after, wait, play, onDispose, own, say, dispose, button, slider, toggle, select }`;
- uses `createLifecycle` and the control builders;
- `classPrefix(slug)` is the first letter of each `-`-separated word, plus the second letter
  when the slug is one word. Examples: `'force-graph'` → `'fg'`, `'zod'` → `'zo'`,
  `'3d-force-graph'` → `'3fg'`.

**Test Cases** (`starter.test.ts`):
- `classPrefix` gives the three results above.
- `starterStage('my-lib')` is under 80 lines and its first line is a `//` header.
- It contains `createLifecycle(`, `from '@/ui/controls.ts'`, and the class `ml-wrap`.
- It defines every member named in the contract.

**Manual compile check** (not committed):
1. Write `starterStage('scaffold-check')` to `packages/scaffold-check/shared/stage.ts`.
2. Run `pnpm check:pkg scaffold-check`. It must report no type errors (the integrity test may
   complain about the missing package.ts; ignore that).
3. Remove the directory.

Then run `pnpm check` (whole repo) once and commit core + scaffold + docs.

### Tasks 4–13: package migrations [Mode: Delegated]

Each task is one agent working in this worktree, without worktree isolation; packages are
disjoint dirs. At most 2 run at once, because Chrome checks are capped box-wide. Each runs
the migration checklist for its packages.

| Task | Packages | Notes from the survey |
| --- | --- | --- |
| 4 | cosmos-gl, leaflet, infographic, vizzu, vfx-js | Reference family A1. leaflet `own()` throws STOPPED when late: keep it. infographic/vizzu `createStage` is async: parent wiring moves before the await. |
| 5 | fuse-js, papaparse, wretch, zod, tanstack-charts | A1. List-style `cycle<T>(items, ms, show, loop)` stays package code over `life`. tanstack `own` is already LIFO via cleanups. |
| 6 | css-doodle, d2, penrose, ky | A2. d2 `engine.ts` throws core STOPPED. ky `report` also ignores `SERVER_STOPPED`. css-doodle's `.cd-bar .btn.cd-on` CSS. |
| 7 | 3d-force-graph, force-graph, globe-gl, cobe | B1. `loop(frame(dt, t))` clamps dt to 0.1: a wrapper over `life.frame`. `own()` with `queueMicrotask` free when late. Disposers ran forward with no try/catch: check order. |
| 8 | embedding-atlas, paper-shaders, vstory, zdog | B2. paper-shaders/vstory use `ctx.signal` as `signal` and have no LST. Now `life.signal` + parent. paper-shaders `loop(frame(t, dt))` order kept. Panel rows keep the 3-column grid filler. |
| 9 | dotlottie, fabric, paper-js, party-js | B3, apply the **wait rule**. paper-js `every`/`after`/`run` activate the scope before `fn`: wrap. |
| 10 | charming, hyperframes, leafer-ui | B3. leafer-ui wait leak and AbortError: apply the wait rule, and switch `script()` to `isStopped`. hyperframes `listen()` stays. |
| 11 | dexie-js, marked, tippy-js, mosaic-vgplot | B4. marked/tippy `play` rethrow non-STOPPED errors: now `life.play`. mosaic-vgplot: wait rule; async stage. |
| 12 | plotly-js, vega, l7, cesium, d3, g2 | B5/B6. `every(ms, fn(i))` matches the core. d3/g2 return a `Cleanup` from `createStage`/`mountChart`: keep the shape, with `life` underneath; `alive` = `!life.disposed`. |
| 13 | postprocessing, galacean, tsl-textures | Partial. Cleanup list and loop only. tsl-textures keeps `dispose(): Promise<void>` as a wrapper. postprocessing's `run` uses `setAnimationLoop`: leave it, but make dispose idempotent through `life`. |
| 14 | Controls only: chart-js, deck-gl, maplibre-gl, perspective, sortablejs, pizzicato, tone-js, aframe, zephyr3d, g6, observable-plot, mermaid, babylon-js, playcanvas, motion, gsap, spark | Checklist steps 4–8 only (no stage change, but still the before/after cards run). aframe/zephyr3d bars build with `bar.ownerDocument`. chart-js `log()` stays. mermaid `buildControls` cases call the core. |

**Constraints for every migration task:**
- No file under `packages/<pkg>/examples/` changes, except an example that awaits `wait`
  unguarded where the adapter is not used. Report each such edit.
- Every file stays ≤300 lines with its one-line header; update headers and comments that
  describe the old lifecycle.
- If a package's behaviour can't be kept without a core change, stop and report. Never
  edit `src/`.
- Never run `git add`, `git commit`, `git stash` or `git checkout`. Other agents edit
  other packages in the same tree.
- `src/ui/controls.css` is global: `.ctl` and `.btn` rules reach every gallery. In
  step 5, also check the package's `.btn` and `output` rules (Task 14 packages included).

**Verification:** checklist steps 6–8 per package. The agent reports the
`cards-compare` output for each package.

### Task 15: Sweep and land [Mode: Direct]

- `rg "Symbol\('stage disposed'\)|new Set<ReturnType<typeof setTimeout>>" packages/*/shared` shows no hits outside the out-of-scope list.
- Any gallery that landed on master meanwhile is merged in and migrated.
- `pnpm check` whole repo, then commit, `deploy`, and claim findings #13641 and #13642.

Batches land as they finish:
- 1–3 plus 4: the core and the reference family;
- 5–8;
- 9–14.

Each batch: commit per package, whole-repo `pnpm check`, `deploy`.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents
