# Pts showcases Implementation Plan

**Goal:** Eight original Pts showcases (design: `docs/plans/2026-12-19-pts-showcases-design.md`),
landed and deployed in two batches of four, on a fill-mode Pts stage.

**Architecture:** `packages/pts/shared/stage.ts` gains `fill: true` on the shared
`src/stage/fill.ts`. Each showcase is `packages/pts/examples/<slug>/` with `showcase.ts`, a
`main.ts` mount, Pts-using model/scene files, `ui.ts` overlay controls and `style.css`. Pure
geometry lives in model files with no DOM, tested in node by `test/pts-<slug>.test.ts`.

**Tech Stack:** Pts 1.0.3, TypeScript, Vite, vitest; checks through `pnpm check:pkg pts`.

---

### Task 0: Fill mode on the Pts stage [Mode: Direct]

**Files:**
- Modify: `packages/pts/shared/stage.ts`, `packages/pts/shared/traps.md`, `docs/package-rules.md`

**Contracts:**
- `StageOptions.fill?: boolean`. In fill mode: `createFillFrame(el, root)`; no wrap column,
  caption, readout panel, hint or bar (`bar === null`; `say`/`info` are no-ops; control
  factories return null); panes have no radius or gap; `width`/`height` are getters updated
  by `fill.observe`; `fill.release()` on dispose.
- Full view only (`!preview`): root `tabindex="0"`, `touch-action:none`, `outline:none`,
  focused on `pointerdown` (listener with the stage signal).
- Non-fill behaviour is unchanged byte for byte in its output DOM.

**Verification:** `pnpm check:pkg pts`; the reference cards on `/dev/cards.html?pkg=pts` still
read OK (sampled pages).

### Tasks 1–4 (batch 1) and 5–8 (batch 2): one showcase each [Mode: Delegated]

One task per piece, in the design's order: 1 `shatter`, 2 `lamplight`, 3 `contour-atlas`,
4 `hanging-mobile`, 5 `kaleidoscope`, 6 `stipple-still-life`, 7 `pen-plotter`,
8 `beat-poster`. The piece's paragraph in the design is its spec; the design's "Shared rules
for every piece" and "The stage in fill mode" apply to all.

**Files (per piece):**
- Create: `packages/pts/examples/<slug>/{showcase.ts,main.ts,ui.ts,style.css}` plus one or
  more model/scene files named for what they hold (e.g. `fracture.ts`, `visibility.ts`,
  `contours.ts`, `rig.ts`). Scaffold with `pnpm new-showcase pts <slug> "<Title>"`.
- Test: `test/pts-<slug>.test.ts`, importing only the DOM-free model files.

**Contracts:**
- `main.ts`: `const mount: Mount = (el, ctx) => { const stage = createStage(el, ctx, { fill: true }); … return stage.dispose; }`.
  Spaces: `stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor, retina: true, resize: true }))`
  (pen-plotter: `SVGSpace` on `stage.pane({ svg: true })`).
- Model files export plain functions over `Pt`/`Group` (and `World`/`Body` for physics) and
  never touch the DOM, so the tests run in node.
- `showcase.ts`: `defineShowcase({ title, summary, tags, docs, added: '2026-12-19' })`; docs are
  keys of `packages/pts/docs/MANIFEST.json`.

**Test cases:** the "Tested:" sentence of each piece in the design, as vitest cases. Examples:

```ts
// shatter: fracturing a 100×100 square shard conserves area and stays inside
it('fracture covers the shard', () => {
  const pieces = fracture(square(0, 0, 100), impact(50, 50), seed('t'));
  expect(sum(pieces.map(Polygon.area))).toBeCloseTo(10000, -1);
  for (const p of pieces) for (const v of p) expect(inside(square, v, 1e-3)).toBe(true);
});
// beat-poster: noisy taps around 500 ms give ~120 BPM
it('tap tempo', () => expect(bpmFromTaps([0, 498, 1003, 1497, 2002])).toBeCloseTo(120, 0));
```

**Constraints:** the offline test (design § Shared rules); files ≤ 300 lines with a header;
purity (read `packages/pts/docs/` and `node_modules/pts/` only); no `audio`.

**Verification (implementer):** `pnpm check:pkg pts` passes.

### Task 9 / 10: Land a batch [Mode: Direct]

After tasks 1–4, and again after 5–8: add the batch's slugs to `lead` in
`packages/pts/package.ts` (design § The set), run `pnpm check:pkg pts`, the cards page for the
batch (OK each, no CLEANUP-THROW on `__cards.unmount()`), screenshots at 1280 and 390 wide, one
scripted touch interaction per piece checked by its visible effect, one `reviewer` pass over
the batch, then commit and `deploy`. After batch 2, `docs/package-showcase-list.md` marks Pts
`✅ showcases (8)` with the eight names, and the traps file holds what was learned.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents
