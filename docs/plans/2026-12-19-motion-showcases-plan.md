# Motion showcases Implementation Plan

**Goal:** Twelve original Motion showcases (product interfaces built on gestures, springs and
layout animation), landed in three batches of four, as specified in
`docs/plans/2026-12-19-motion-showcases-design.md`.

**Architecture:** Each piece is `packages/motion/examples/<slug>/` with `showcase.ts`, `main.ts`
and helper files. Gestures and observers live in one `scopeMotion`; every animation goes through
a keyed tracker, `packages/motion/shared/live.ts`, which runs it outside the scope and stores at
most one animation per key. A text-scanning test guards the rules.

**Tech Stack:** motion 14.14.0, three (chair-studio only, through `shared/three.ts`),
TypeScript, Vite, vitest (happy-dom for `live.ts`).

---

### Task 0: Shared tracker and the showcase guard test [Mode: Direct]

**Files:**
- Create: `packages/motion/shared/live.ts`
- Create: `test/motion-showcases.test.ts` (guard rules, their fixtures, the `live` tests and
  the scan of every showcase; `// @vitest-environment happy-dom` for the `live` part)
- Modify: `docs/package-rules.md` (the Motion bullet gains the showcase rules)

**Contracts** (design doc § Bookkeeping):
- `createLive(M?: LiveMotion): Live`, `LiveMotion = Pick<typeof Motion, 'animate' | 'animateLayout' | 'scopeMotion'>`.
- `Live`: `slot(key)` → `{ animate, layout, track }` (`animate`/`layout` typed as Motion's own; `layout`
  returns the builder; `track(controls | thenable)`),
  `after(s, fn)`, `every(s, fn)` (both return a cancel), `onDispose(fn)`, `kill()`, `size`.
- Guard helpers exported from the test file: `stripComments`, `callArgs(code, openParenIndex)`,
  `guardProblems(code)`.

**Test cases:**
- Guard fixtures: `import { animate, drag } from 'motion'` fails; `import { drag, press } from 'motion'` passes;
  `scroll(cb, { container: box })` and `scroll(live.slot('k').animate(a, b), { container })` pass,
  `scroll(cb)` and `scroll(a, { axis: 'x' })` fail, `el.scroll(0, 0)` and `autoScroll(x)` pass;
  `resize((e) => 1)` fails, `resize(box, f)` passes; `frame.update(f, true)` without
  `cancelFrame(` fails, with it passes; `delay(` fails; `window.addEventListener('keydown'`
  fails, `'resize'` passes; a URL fails except the SVG namespace; a rule inside a comment passes.
- `live` (motion values in happy-dom): finished → size 0; same key twice → first is stopped
  (`state` idle) and size 1; `kill()` stops a running one; `after` cancelled by `kill()` never
  fires; `live.slot(k).animate` inside `scope.run` keeps running after `scope.stop()`; `track` with a
  deferred thenable resolved after `kill()` stops its controls; superseded before resolving →
  stopped on arrival.

**Verification:** `pnpm check:pkg motion`.

### Tasks 1–12: one showcase each [Mode: Delegated]

One task per piece in the design doc § The set, in batch order, at most two implementers at a
time (the box is shared). Each implementer gets: its piece's section of the design doc, § Bookkeeping
and § Common to every piece, `packages/motion/shared/live.ts`, the trap list at the top of
`packages/motion/shared/ui.ts`, and one reference example close to its lead feature for the
gallery's Motion idiom (e.g. `examples/pinch-photo-zoom/main.ts`, `examples/bottom-sheet/main.ts`).

**Files:** `packages/motion/examples/<slug>/{showcase.ts, main.ts, style.css, …}`, scaffolded by
`pnpm new-showcase motion <slug> "<Title>"`; `test/motion-<slug>.test.ts` for the piece's pure
logic module(s).

**Contract (every piece):**
- `showcase.ts`: `defineShowcase({ title, summary, tags, docs, added: '2026-12-19' })`; `docs`
  = keys of `packages/motion/docs/MANIFEST.json` whose APIs it uses.
- `mount(el, { preview, signal })` returns a cleanup in the design's order; in `preview` no
  gestures, no controls, one `live.every` script calling the piece's actions.
- `style.css` one block under `[data-example='motion/<slug>']`, no `@keyframes`; full view
  starts with `&&& { … }` when it needs flex centring (ui.ts trap list). Files ≤300 lines with a
  header line.
- Purity: reads `packages/motion/docs/` and `node_modules` code of motion / framer-motion /
  motion-dom / motion-utils (and three for chair-studio) only.
- Do not add `lead` to `package.ts` (the orchestrator does at landing).

**Verification (implementer):** `pnpm check:pkg motion` passes (types, integrity, the guard
test, its own test). No dev server, no browser.

### Batch verification and landing [Mode: Direct], after tasks 1–4, 5–8, 9–12

1. `pnpm check:pkg motion`.
2. `/dev/cards.html?pkg=motion&slugs=<batch>`: OK for each card; `__cards.unmount()` reports no
   CLEANUP-THROW.
3. Full-view screenshots at 1280 and 390 wide, looked at; one scripted interaction per piece
   in Chrome with touch emulation, checked by its visible effect.
4. A `reviewer` reads the batch's code against `docs/showcases.md` § Quality bar and the design
   doc § Bookkeeping.
5. Add the batch's slugs to `lead` in `packages/motion/package.ts` (design doc order); commit;
   `deploy` (`--update` on the first batch).

After batch 3: mark Motion `✅ showcases (12)` in `docs/package-showcase-list.md` with the twelve
names.
