# Paper.js Showcases Implementation Plan

**Goal:** Give the Paper.js gallery eight original showcases, built in two deployed batches
of four, on a full-size `fill` mode of the package's shared stage.

**Architecture:** `packages/paper-js/shared/stage.ts` gains `fill: true`: the frame is
absolutely positioned inside `el`, sized from it, and refitted by a ResizeObserver that
calls `onResize` listeners. The scene fit becomes a pure function with a unit test. Each
showcase is an example folder with `showcase.ts` (the showcase kind from session
140afc99, `docs/showcases.md`), `main.ts` and helper files. Spec:
`docs/plans/2026-12-18-paper-js-showcases-design.md`.

**Tech Stack:** TypeScript, Paper.js 0.17.0, vitest, Vite.

**Precondition for Tasks 2+:** the `feat(showcases): …` commit is on master and this branch
is rebased onto it (`defineShowcase`, `pnpm new-showcase`, `docs/showcases.md` exist).

---

### Task 1: Stage fill mode [Mode: Direct]

**Files:**
- Create: `packages/paper-js/shared/fit.ts`: `fitScene(view: readonly [number, number], scene: readonly [number, number]): { zoom: number; center: readonly [number, number] }` (contain fit, centre of the scene). Returns `null` for a zero or non-finite side of either argument; `own()` and the refit then keep the previous zoom and centre.
- Modify: `packages/paper-js/shared/stage.ts`: `StageOptions.fill?: boolean`; `Stage.onResize(fn: (size: { width: number; height: number }) => void): void`; `width`/`height` become getters; `own()` and refits use `fitScene`. Fill-mode behaviour exactly as the design's § The stage (el positioned and restored, frame absolute inset 0, `box` = frame, `bar` null, no hint, 560 × 320 fallback, observer ignoring 0 and unchanged sizes, `view.viewSize` + canvas CSS size, listeners in try/catch with scope active, immediate call when a scope is owned, disconnect on dispose). Non-fill behaviour unchanged. If the file passes 300 lines, move the fill sizing into `shared/fill.ts`.
- Modify: `packages/paper-js/shared/traps.md`: a "Showcases (fill mode)" section; scope the `view.bounds` rule to reference examples.
- Modify: `docs/package-rules.md` Paper.js entry: one sentence pointing showcases at `fill: true`.
- Test: `test/paper-js-fit.test.ts`.

**Test Cases:**
- `fitScene([560, 320], [800, 600])` → zoom `320/600`, center `[400, 300]`.
- `fitScene([1200, 720], [800, 600])` → zoom `1.2`.
- `fitScene([0, 320], [800, 600])` → `null`; `fitScene([560, 320], [0, 600])` → `null`.

**Verification:** `pnpm check:pkg paper-js` passes; one probe showcase mounted in the dev
cards page and the full view resizes with the window (checked by this session, which runs the one dev server, once the first batch-1 piece exists).

### Tasks 2–5: Batch 1 showcases [Mode: Delegated, one implementer per piece, two at a time]

One folder each under `packages/paper-js/examples/`, scaffolded with
`pnpm new-showcase paper-js <slug> "<Title>"`: `jigsaw-workshop` (Jigsaw workshop),
`papercut-snowflake` (Papercut snowflake), `stained-glass` (Stained glass),
`bezier-studio` (Bézier studio). Each piece's content is its entry in the design's § The
set, which is the spec; the implementer brief points at that entry plus this task.

**Constraints (every piece):**
- `createStage(el, ctx, { fill: true, scene? })`, then `new paper.PaperScope()`,
  `scope.setup(stage.canvas)` and `stage.own(scope)` **in `main.ts`** (the offline test
  checks `own()` in main.ts only), `return stage.dispose`.
- Layout in `stage.onResize`; overlay controls are HTML in `stage.frame`, handlers through
  `stage.run`; nothing created in a timer or DOM callback outside `stage.run/every/after`.
- Preview (`ctx.preview`): alive without input via `stage.repeat` + `stage.ghost(view)` or
  `onFrame`; no controls, no downloads, no network, no sound.
- Files ≤300 lines with a header line; `style.css` one block under
  `[data-example='paper-js/<slug>']`, no `@keyframes`.
- Docs read: `packages/paper-js/docs/` and `node_modules/paper/` only; `showcase.ts`
  `docs` lists the files whose APIs the piece uses; `tags` the APIs it composes.
- Traps: `packages/paper-js/shared/traps.md` in full before starting; add any new trap.
- No dev server, no browser. Check with `pnpm check:pkg paper-js`.

**Verification per piece (implementer):** `pnpm check:pkg paper-js` passes.

### Task 6: Batch 1 verification and deploy [Mode: Direct]

Per `docs/showcases.md` § Verifying a batch: `pnpm check:pkg paper-js`; the one dev
server, `/dev/cards.html?pkg=paper-js&slugs=jigsaw-workshop,papercut-snowflake,stained-glass,bezier-studio`
reads OK and `__cards.unmount()` shows no CLEANUP-THROW; caxi screenshots of each full
view at 1280 and 390 wide, read by eye; one scripted interaction per piece checked by its
visible effect; a `reviewer` pass over the batch's code against the quality bar; fix;
`lead` in `package.ts` puts the four showcases first; commit; `deploy --update`. Then stop
for Mase's judgement.

### Tasks 7–11: Batch 2 [after Mase approves batch 1]

`island-atlas`, `transit-map`, `neon-workshop`, `guilloche-note` as Tasks 2–5 (Delegated,
two at a time, same constraints), then verification and deploy as Task 6. Mark the
Paper.js showcase entry in `docs/package-showcase-list.md` § Showcases when the set ships.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A (`[Mode: Direct]`) tasks: orchestrator implements directly
- Mode B (`[Mode: Delegated]`) tasks: dispatched to subagents
