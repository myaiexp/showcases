# textmode.js showcases Implementation Plan

**Goal:** Twelve original textmode.js showcases (design: `docs/plans/2026-12-19-textmode-js-showcases-design.md`),
landed and deployed in three batches of four, on a fill-mode textmode stage.

**Architecture:** `packages/textmode-js/shared/stage.ts` gains `fill: true` on the shared
`src/stage/fill.ts`, `stage.onResize` and `stage.pointer` (mouse and touch as one press/move/release
stream). Each showcase is `packages/textmode-js/examples/<slug>/` with `showcase.ts`, a `main.ts`
mount, scene/model files, `ui.ts` overlay controls and `style.css`. DOM-free logic (generators,
solvers, field of view, encoders) lives in model files tested in node by
`test/textmode-js-<slug>.test.ts`. `test/textmode-js-showcases.test.ts` guards the showcase rules.

**Tech Stack:** textmode.js 0.19, textmode.filters.js 1.3, textmode.figlet.js 1.0, TypeScript, Vite,
vitest; checks through `pnpm check:pkg textmode-js`.

---

### Task 0: Fill mode, pointer helper and the showcase guard [Mode: Direct]

**Files:**
- Modify: `packages/textmode-js/shared/stage.ts` (split into `stage.ts` + `fill-stage.ts` if it
  would pass 300 lines), `packages/textmode-js/shared/traps.md`, `docs/package-rules.md`
- Create: `packages/textmode-js/shared/pointer.ts`, `test/textmode-js-showcases.test.ts`

**Contracts:**
- `StageOptions.fill?: boolean`. In fill mode: `createFillFrame(el, root)`; no wrap column,
  caption, hint or bar (`bar === null`, `say` a no-op, control factories return null);
  `stage.size.width/height` are the fill frame's current size; on `fill.observe` change every
  owned sketch gets `t.resizeCanvas(w, h)` (logical size), then `onResize` callbacks run;
  `fill.release()` on dispose. Full view only: root `tabindex="0"`, `outline:none`, focused on
  `pointerdown` (listener with the stage signal).
- `stage.onResize(fn: (width: number, height: number) => void): void` (also present, never
  firing, outside fill mode).
- `stage.pointer(t, handlers: { down?, move?, up? }, opts?: { hover?: boolean }): void` where each
  handler gets `{ x: number; y: number; kind: 'mouse' | 'touch' }` (centred grid coordinates).
  Mouse: `mousePressed`/`mouseDragged` (+`mouseMoved` with hover)/`mouseReleased`. Touch:
  `touchStarted`/`touchMoved`/`touchEnded`/`touchCancelled`, first touch id only.
- Non-fill behaviour unchanged.
- Guard test, for folders with `showcase.ts`: `main.ts` calls `createStage(` with `fill: true`;
  every `addEventListener(` passes `signal`; no `window.`/`document.addEventListener`; no
  `.keyPressed(`, `.keyReleased(`, `.keyTyped(`, `.isKeyPressed(`; a file with
  `URL.createObjectURL` also calls `URL.revokeObjectURL`.

**Test Cases:** the guard's own rule checks, as in `test/css-doodle-showcases.test.ts`:

```ts
expect(fileProblems("root.addEventListener('keydown', f, { signal: stage.signal })")).toEqual([]);
expect(fileProblems("root.addEventListener('keydown', f)")).toHaveLength(1);
expect(fileProblems('t.keyPressed((e) => go(e))')).toHaveLength(1);
expect(fileProblems('const u = URL.createObjectURL(b); a.href = u;')).toHaveLength(1);
expect(folderProblems({ 'main.ts': 'createStage(el, ctx, { fill: true }); return stage.dispose;' })).toEqual([]);
```

**Verification:** `pnpm check:pkg textmode-js`; a reference page of `/dev/cards.html?pkg=textmode-js`
still reads OK; a scratch fill-mode sketch resized from 560×320 to 390×640 keeps its canvas CSS
size equal to the root at `pixelDensity` 2 (removed before commit). If it does not, the stage pins the canvas's CSS size
to the root after each resize, as `examples/pixel-density` does.

### Tasks 1–12: one showcase each [Mode: Delegated]

Batch 1: 1 `undercroft`, 2 `night-city`, 3 `marquee`, 4 `engraver`. Batch 2: 5 `canyon-run`,
6 `incense`, 7 `sonar`, 8 `teletext`. Batch 3: 9 `aquarium`, 10 `ansi-studio`, 11 `bonsai`,
12 `rime`. The piece's paragraph in the design is its spec; the design's "The stage in fill
mode" and "Shared rules for every piece" apply to all.

**Files (per piece):**
- Create: `packages/textmode-js/examples/<slug>/{showcase.ts,main.ts,style.css}`, `ui.ts` when it
  has overlay controls, plus model/scene files named for what they hold (e.g. `dungeon.ts`,
  `fov.ts`, `city.ts`, `facade-shader.ts`, `bulb-font.ts`, `fit.ts`, `solver.ts`). Scaffold with
  `pnpm new-showcase textmode-js <slug> "<Title>"`.
- Test: `test/textmode-js-<slug>.test.ts` (not for `engraver`), importing only DOM-free model files.

**Contracts:**
- `main.ts`: `const mount: Mount = (el, ctx) => { const stage = createStage(el, ctx, { fill: true }); const t = stage.own(textmode.create({ ...stage.size, fontSize, plugins })); … return stage.dispose; }`.
- Model files export plain functions and data over numbers and arrays, never touch the DOM or
  a `Textmodifier`, so the tests run in node.
- `showcase.ts`: `defineShowcase({ title, summary, tags, docs, added: '2026-12-19' })`; docs are
  keys of `packages/textmode-js/docs/MANIFEST.json`.

**Test Cases:** the "Tested:" sentence of each piece in the design, as vitest cases. Examples:

```ts
// undercroft: every floor is connected
it.each(range(20))('seed %i is connected', (seed) => {
  const floor = generateFloor(seed, 64, 40);
  expect(reachable(floor, floor.start)).toEqual(allFloorCells(floor));
});
// rime: BFS answer is minimal
it('BFS matches iterative deepening', () => {
  for (const lvl of smallLevels) expect(solve(lvl)!.length).toBe(iddfsLength(lvl, 12));
});
// teletext: mosaic encoder
it('maps the top-left and bottom-right blocks', () => {
  expect(mosaicIndex([[1, 0], [0, 0], [0, 0]])).toBe(1);
  expect(mosaicIndex([[0, 0], [0, 0], [0, 1]])).toBe(32);
});
```

**Constraints:** the offline test and the showcase guard; files ≤ 300 lines with a header;
purity (read `packages/textmode-js/docs/` and the three `node_modules` packages only); no
`audio`; the implementer does not edit `shared/`, `package.ts`, `traps.md` or docs outside its
folder and test, and reports in its final message the traps it found and the docs keys and tags it declared.

**Verification (implementer):** `pnpm check:pkg textmode-js` passes; the card and the full view
were looked at in `pnpm dev` (or caxi) at 560×320 and 390×640.

### Tasks 13–15: Land a batch [Mode: Direct]

After each batch: add its slugs to `lead` in `packages/textmode-js/package.ts` (design § The set),
add reported traps to `shared/traps.md`, run `pnpm check:pkg textmode-js`, the cards page for the
batch (OK each, no CLEANUP-THROW on `__cards.unmount()`), screenshots of each full view at 1280 and
390 wide, one scripted touch interaction per piece (real `TouchEvent`s on the canvas) checked by
its visible effect, one `reviewer` pass over the batch, then commit and `deploy`. After batch 3,
`docs/package-showcase-list.md` marks textmode.js `✅ showcases (12)` with the twelve names.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents
