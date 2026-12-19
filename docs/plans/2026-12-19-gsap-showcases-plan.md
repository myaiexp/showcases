# GSAP showcases Implementation Plan

**Goal:** Twelve original GSAP showcases, landed in three batches of four, as specified in
`docs/plans/2026-12-19-gsap-showcases-design.md`.

**Architecture:** Each piece is `packages/gsap/examples/<slug>/` with `showcase.ts`,
`main.ts` and helper files; long-lived GSAP objects live in one `gsap.context`, per-input
and callback-chained tweens go through `packages/gsap/shared/live.ts`. A text-scanning test
guards page-wide state. No shared stage.

**Tech Stack:** GSAP 3.15.1 (all plugins), pixi.js 8 (piece 10 only), TypeScript, Vite,
vitest.

---

### Task 0: Shared tracker and the showcase guard test [Mode: Direct]

**Files:**
- Create: `packages/gsap/shared/live.ts`
- Create: `test/gsap-showcases.test.ts` (the guard and the `live` tests, one file)
- Modify: `docs/package-rules.md` (the GSAP bullet gains the showcase rules: context vs
  `live`, the banned statics, `scroller` always)

**Contracts:**
- `createLive(): { add<T extends gsap.core.Animation>(a: T): T; kill(): void }`. `add`
  first deletes every tracked animation with no `parent`, then records `a`; `kill` kills
  all and clears.
- The test lists showcase folders (`packages/gsap/examples/*/showcase.ts`), reads their
  `.ts` files except metadata, strips comments, and checks the rules in the design doc §
  Bookkeeping. With zero showcases it passes (batch 1 lands with it).

**Test Cases:**
- `live.add` on a finished tween, then `add` again → the finished one is gone (size 1).
- `live.kill()` kills a running tween (`parent` null afterwards).
- Guard test: a source string with `scrollTrigger: { trigger: x }` fails the scroller
  rule; one with `scrollTrigger: {\n scroller: s,\n trigger: x }` passes; a nested object
  inside the config (`snap: { snapTo: 'labels' }`) doesn't end the brace match early;
  `// gsap.defaults(` in a comment passes. The rule functions are exported from the test
  file's own scope and exercised on these fixtures before the real sources.

**Verification:** `pnpm check:pkg gsap`.

### Tasks 1–12: one showcase each [Mode: Delegated]

One task per piece in the design doc § The set, in batch order. Each implementer gets the
design doc section for its piece, the design doc § Bookkeeping and § Common to every piece, this plan's common contract, and the reference example
`packages/gsap/examples/snap-to-labels/main.ts` for the gallery's GSAP idiom.

**Files:** `packages/gsap/examples/<slug>/{showcase.ts, main.ts, style.css, …}`, scaffolded
by `pnpm new-showcase gsap <slug> "<Title>"`.

**Contract (every piece):**
- `showcase.ts`: `defineShowcase({ title, summary, tags, docs, added: '2026-12-19' })`,
  `docs` = vendored files whose APIs it uses (keys of `packages/gsap/docs/MANIFEST.json`).
- `mount(el, { preview, signal })` returns a cleanup in the design doc's cleanup order;
  `style.css` is one block under `[data-example='gsap/<slug>']`, no `@keyframes`; files
  ≤300 lines with a header line.
- Purity: reads `packages/gsap/docs/` and `node_modules/gsap/` only.

**Verification (implementer):** `pnpm check:pkg gsap` passes. No dev server, no browser.

### Batch verification and landing [Mode: Direct], after tasks 1–4, 5–8, 9–12

1. `pnpm check:pkg gsap`.
2. `/dev/cards.html?pkg=gsap&slugs=<batch>`: OK for each card; `__cards.unmount()` reports
   no CLEANUP-THROW.
3. Full-view screenshots at 1280 and 390 wide, looked at; one scripted interaction per
   piece in Chrome with touch emulation, checked by its visible effect.
4. A `reviewer` reads the batch's code against `docs/showcases.md` § Quality bar and the
   design doc § Bookkeeping.
5. Add the batch's slugs to `lead` (batch 1 creates the field) in `packages/gsap/package.ts`; commit; `deploy`
   (`--update` on the first batch).

After batch 3: mark GSAP `✅ showcases (12)` in `docs/package-showcase-list.md` with the
twelve names.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents
