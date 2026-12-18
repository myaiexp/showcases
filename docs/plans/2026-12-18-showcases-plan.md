# Showcases Implementation Plan

**Goal:** Add showcases (original pieces in `examples/<slug>/showcase.ts`) as every package's
primary content, with the docs ports beneath them as "Reference", then build twelve anime.js
showcases in three deployed batches.

**Architecture:** The kind comes from the metadata file name. The registry turns `meta.ts`
and `showcase.ts` into one `ExampleEntry` with `kind`, and gives showcases the
reserved section `'Showcases'`, which sorts first. The package view renders showcases as
its main grid and the reference examples (filtered, batched) beneath. Spec: `docs/plans/2026-12-18-showcases-design.md`.

**Tech Stack:** TypeScript, Vite globs, vitest, anime.js 4.5.

---

### Task 1: Contracts and registry [Mode: Direct]

**Files:**
- Modify: `src/types.ts`: add `ShowcaseMeta`, `defineShowcase`, `SHOWCASES = 'Showcases'`,
  `ExampleKind = 'showcase' | 'reference'`.
- Modify: `src/registry.ts`: add a lazy glob `'/packages/*/examples/*/showcase.ts'`. `loadExamples`
  merges both globs into `ExampleEntry` (`kind`, and `section: SHOWCASES` with
  `provenance: 'pure'` for showcases). `PackageEntry` gains `showcaseCount`. `loadSources`
  ranks `showcase.ts` like `meta.ts` (last).
- Modify: `src/example-order.ts`: `sortExamples` puts `SHOWCASES` ahead of `pkg.sections`.
- Modify: `vite.config.ts`: `META` matches `(meta|showcase)\.ts`.
- Modify: `src/example-filter.test.ts`, `src/gallery-logic.test.ts`: their literals gain
  `kind` / `showcaseCount`.
- Modify: `src/gallery-logic.ts`: sort `showcases` ("Most showcases"); `examples` relabelled
  "Most reference examples". `exampleCount` counts `meta.ts` keys only.
- Test: `src/example-order.test.ts` (showcases first, lead order applies within them),
  `src/example-entry.test.ts`, `src/gallery-logic.test.ts` (showcases sort).

**Contracts:**
- `export interface ExampleEntry extends ExampleMeta { pkg: string; slug: string; kind: ExampleKind }`
- `export function toEntry(pkg: string, slug: string, meta: ExampleMeta | ShowcaseMeta, kind: ExampleKind): ExampleEntry`
  (pure, in `src/example-entry.ts` so it is testable without Vite globs).

**Test Cases:**
- `sortExamples` with sections `['A','B']` and entries in A, B and Showcases → Showcases first.
- `lead: ['s2']` puts showcase s2 before s1 within Showcases.
- `toEntry(..., 'showcase')` yields `section: 'Showcases'`, `provenance: 'pure'`, `kind: 'showcase'`.

### Task 2: Integrity, tree and every meta.ts reader [Mode: Direct]

**Files:**
- Create: `test/meta-file.ts`: `META_FILES`, `isMetaFile(name: string): boolean`,
  `metaFileOf(exampleDir: string): string` (absolute path; throws unless exactly one exists).
- Modify, to use it: `test/example-sources.ts`, `test/pts-offline.test.ts`,
  `test/wavesurfer-offline.test.ts`, `test/phaser-offline.test.ts`, `test/melonjs-offline.test.ts`,
  `test/aframe-offline.test.ts`, `test/cesium-citations.test.ts`, `test/penrose-citations.test.ts`.
  Comments in leaflet, paper-js, globe-gl and fabric offline tests that say "meta.ts files are
  skipped" become "metadata files".
- Modify: `test/tree.ts`: `ExampleOnDisk` gains `kind` and its `meta` is normalised by `toEntry`
  (so `meta.section`/`meta.provenance` keep working for every existing test).
- Modify: `test/integrity.test.ts`: a folder has exactly one of `meta.ts` and `showcase.ts`. A
  showcase has docs refs. No package lists `'Showcases'` in `sections`. The section check
  accepts `SHOWCASES` only for showcases.
- Modify: `scripts/new-example.ts`: `--showcase` writes `showcase.ts` (`defineShowcase`, no
  section argument). Add `"new-showcase"` to package.json scripts: `pnpm new-showcase <pkg> <slug> "<Title>"`.

**Verification:** `pnpm check:pkg animejs` passes. A scratch folder with both files fails the
integrity test (checked by hand, then removed).

### Task 3: Presentation [Mode: Direct]

**Files:**
- Modify: `src/views/package.ts`: split entries by `kind`. Showcases render all at once in
  `sc-showcase-grid` directly under the header (or one line "No showcases yet."). Beneath
  them is a "Reference" divider with its one-line explainer. The toolbar (when references
  exceed one batch) and the batched, sectioned reference grids sit under it, built from the
  reference entries only. The card code moves to `src/views/example-card.ts` to keep
  package.ts under 300 lines.
- Modify: `src/views/example.ts`: a showcase stage adds `sc-stage-showcase` and its tag reads
  "Showcase"; a reference example's section tag reads "Reference · <section>".
- Modify: `src/views/home.ts`: the card leads with "N showcases" when any, then "M reference
  examples". The header counts both, showcases first.
- Modify: `src/styles/app.css`: `.sc-showcase-grid { --card-min: 520px; --stage-h: 320px }`
  and `.sc-stage-showcase` (padding 0, `min-height: min(78vh, 720px)`).
- Modify: `src/dev/cards.ts` (where it builds each card box) sets `sc-dev-card-showcase` from
  the entry's `kind`. `dev/cards.html` sizes that box 560×320, and its grid becomes
  `repeat(auto-fill, minmax(280px, max-content))`.

**Verification:** in `pnpm dev`, the anime.js page opens on the wide showcase cards, with
Reference beneath and the search filtering reference only. `/dev/cards.html?pkg=animejs&slugs=<showcase>` gives a 560×320 box.

### Task 4: Docs [Mode: Direct]

`docs/pattern.md` § Showcases (contract, preview size, quality bar, verification). In
`CLAUDE.md`, the intro says showcases are the primary content with reference beneath, and it
adds the `new-showcase` command. The purity rule names both kinds. Add a `docs/package-rules.md`
animejs entry if one is needed. A ranked "Showcases" section goes in
`docs/package-showcase-list.md`. `README.md` gets the same framing as CLAUDE.md.

### Tasks 5–7: anime.js batches [Mode: Delegated, one implementer per showcase]

Each showcase is one folder `packages/animejs/examples/<slug>/` with `showcase.ts`, `main.ts`
and helper files ≤300 lines each, built only from `packages/animejs/docs/` and
`node_modules/animejs/`. It meets the quality bar in the design doc.

- Batch 1: `kinetic-title-sequence`, `card-deck`, `isometric-city`, `tower-stacker`.
- Batch 2: `emblem-morph`, `pointer-rope`, `layout-gallery`, `scroll-story`.
- Batch 3: `orrery`, `three-choreography`, `micro-interactions`, `line-landscape`.

**Verification, per batch:** `pnpm check:pkg animejs`; cards page OK plus a clean unmount;
caxi screenshots of the full view at 1280 and 390; a `reviewer` pass; commit; `deploy`.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents
