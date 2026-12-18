# Showcases: original pieces as each package's main content

Date: 2026-12-18. Approved by Mase (larger cards; anime.js first, batches of about four).
Corrected the same day: showcases are the primary content of every package, and the docs
ports are secondary reference beneath them.

## Problem

Almost every example is a port of one docs page (`provenance: 'pure'`). A gallery like
anime.js shows its API one call at a time and never shows what the library can do when
its parts are combined. Mase wants proper showcases: original pieces built to impress,
held to the same contracts and verification as the docs ports. The repo is called
showcases, so the showcases are the main thing on every package page. The docs ports stay
as a reference that sits beneath them.

## Terms

- **Showcase**: an original piece (`showcase.ts`). This is the primary content.
- **Reference example**: a port of one docs feature (`meta.ts`, today's 10k+ examples).
  It is secondary, and the UI calls the group "Reference".
- `kind: 'showcase' | 'reference'` names the two in code.

## What a showcase is

An original, finished piece that composes several of the library's features: a product
UI, a generative poster, a small game, a scroll story. It is not a docs feature tour.

The purity rule still holds. A showcase builder reads `packages/<pkg>/docs/` and
`node_modules/<npm>/` only, never community examples or the official demo gallery. That
keeps "original" honest and keeps the comparison phase meaningful. A showcase cites
the docs files whose APIs it uses, like a pure example.

## Data model

A showcase lives in `packages/<pkg>/examples/<slug>/` like any example. That way the
slug and URL scheme, the per-package offline tests that scan `examples/`, `check:pkg`'s
scope, the cards page and the source view all cover it unchanged. Its metadata file is
**`showcase.ts`** in place of `meta.ts`, exporting `defineShowcase({...})`:

```ts
interface ShowcaseMeta {
  title: string;
  summary: string;
  tags: readonly string[];   // the library APIs it composes
  docs: readonly string[];   // non-empty, keys of docs/MANIFEST.json
  added: IsoDate;
  audio?: boolean;
}
```

It has no `section` and no `provenance`: a showcase is always pure, and it spans sections.

The kind comes from the file name, not from a field. The home page only has the meta
globs' keys (metas load lazily per package), so a file name is the one thing it can count
without loading every meta. A folder holding both files, or neither, is an integrity error.

The registry turns both into one `ExampleEntry` with `kind: 'showcase' | 'reference'`. A
showcase entry gets `section: SHOWCASES` (`'Showcases'`) and `provenance: 'pure'`, so
grouping, ordering, search and the section picker work without branching.
`sortExamples` puts the Showcases section first, ahead of the package's docs sections;
`lead` orders showcases within it as it does any section. The integrity test holds the
name both ways: no package lists `'Showcases'` in `sections`, and a docs example's section
must be one of the package's (so never `'Showcases'`).

The normalising step is one pure function, `toEntry(pkg, slug, meta, kind)` in
`src/example-entry.ts`. `loadExamples` calls it and so does `test/tree.ts`, so
`ExampleOnDisk.meta` also carries `section` and `provenance`, and the existing tests that read
`meta.section` or `meta.provenance` (echarts and d3 citations, integrity) keep working.

The registry gets a second lazy glob for `showcase.ts`. `countExamples` counts both globs,
and the showcase glob's keys alone give `showcaseCount`. The vite meta chunk group
(`vite.config.ts` `META`) matches `showcase.ts` too, so a package's showcase metas share its
one meta chunk. `loadSources` ranks `showcase.ts` last like `meta.ts`. Both are shown as
source, as `meta.ts` is today.

**Every reader of `meta.ts` by path** moves to one helper, `test/meta-file.ts`:
`META_FILES = ['meta.ts', 'showcase.ts']`, `isMetaFile(name)` and `metaFileOf(exampleDir)`
(it throws unless exactly one exists). Today those readers are `test/tree.ts`,
`test/example-sources.ts` (which skips metadata when it gathers running code), the offline
tests that read meta text for `audio: true` (pts, wavesurfer, phaser, melonjs), the aframe
filter, and the cesium and penrose citation tests. With the helper, a showcase in any of
those packages is checked like any other example.

## Presentation

The package page is two tiers. Showcases are the page and the reference sits beneath them.

- **Package page, showcases:** right under the package header, with no toolbar above it,
  comes the Showcases grid (`sc-showcase-grid`). Its cards are wide (`--card-min` about
  520px) and have a 320px stage (`--stage-h`), one column on a phone. A package with no
  showcases yet says so in one line there.
- **Package page, reference:** a divider heading "Reference", with one line: "One docs
  feature per card, ported from the official documentation." Then come today's grouped
  docs sections with their 200px cards. The search and section picker sit at the top of
  this tier and filter only the reference examples. The picker keeps listing docs sections
  only, so showcases are never filtered out of view. The reference loads in batches as now.
- **Example view:** a showcase gets the `sc-stage-showcase` stage: full content width,
  `min-height: min(78vh, 720px)`, no padding, so the piece owns the area. The tag row shows
  "Showcase" in place of the section. A reference example's section tag is prefixed
  "Reference ·". The pager runs over the gallery order, showcases first.
- **Home:** a package card leads with "N showcases" when it has any, then "M reference
  examples". The header counts showcases first, then reference examples, and its line about
  purity covers both. A sort "Most showcases" is added, and the default sort stays.
- **Counts:** `exampleCount` counts reference examples only (`meta.ts` keys) and
  `showcaseCount` counts showcases (`showcase.ts` keys). The existing "Most examples" sort
  keeps sorting on `exampleCount` and is relabelled "Most reference examples".

## The showcase preview contract

A showcase card is about 520–700 × 320 on a desktop and about 340 × 320 on a phone, so a
showcase sizes itself from `el` (`clientWidth`/`clientHeight`, plus a `ResizeObserver` in
the full view), never from fixed numbers. Every other card rule still applies: alive
without input, no network, no sound, light.

`/dev/cards.html` mounts a showcase in a 560 × 320 box, so the dev check sees what the
gallery shows. `cards.ts` reads the kind from the registry entry and gives that card a
`sc-dev-card-showcase` class, which `dev/cards.html` sizes; the grid's fixed 280px columns
become `auto-fill` over a 280px minimum so the wide box fits.

`pnpm new-showcase <pkg> <slug> "<Title>"` is `scripts/new-example.ts` with `--showcase`:
it writes `showcase.ts` (no section argument) with `main.ts` and `style.css`.

## Quality bar (docs/pattern.md § Showcases)

On top of every gallery contract (cleanup stops everything, preview alive without input,
no network or sound in the preview, scoped CSS, no `@keyframes`, files ≤300 lines with a
header line), a showcase:

- composes at least three of the library's modules or major features;
- responds to input in the full view (pointer, drag, keys, scroll or controls), with
  touch working as well as a mouse (Mase uses an Android phone);
- lays out well at 360px and at 1200px wide;
- keeps its own DOM bounded (no unbounded node growth, pooled particles) and holds a smooth
  frame rate on a mid-range phone;
- reads as a finished piece: a deliberate palette and typography, no placeholder text, no
  debug chrome. Controls, where it has any, are part of the design.

`main.ts` stays the readable entry. A showcase may split into several files (scene,
data, input), all shown as source.

## Verification, per batch

1. `pnpm check:pkg <pkg>` passes (types, integrity, the package's tests).
2. `/dev/cards.html?pkg=<pkg>&slugs=<the batch>` reads OK for every card, and
   `__cards.unmount()` reports no CLEANUP-THROW.
3. A caxi screenshot of each full view at 1280 and 390 wide, read and judged by eye, and a
   scripted interaction (drag, click or key) checked through its visible effect.
4. A `reviewer` subagent reads the batch's code (not the builder's verdict) against this bar.
5. Deploy. Mase judges the first batch before the rest is built.

## anime.js set (about twelve)

Batch 1, the first deploy:
- `kinetic-title-sequence`: kinetic type title sequence.
- `card-deck`: a draggable card deck.
- `isometric-city`: an isometric city that assembles.
- `tower-stacker`: a tap-timing stacking game.

The rest, in batches of about four: `emblem-morph` (a morphing, line-drawn SVG emblem),
`pointer-rope` (chained animatables), `layout-gallery` (a filterable layout grid),
`scroll-story`, `orrery` (motion paths), `three-choreography` (the Three.js adapter),
`micro-interactions` (a UI kit) and `line-landscape` (generative line art). Each batch lands
and deploys on its own.

## After anime.js

Showcases are now the primary content of every package, so a package's work is not done
when its reference gallery ships. `docs/package-showcase-list.md` gains a "Showcases"
section that ranks the built packages for showcase work, most showcase potential first
(animation or not). Later sessions work down it, and a package whose first showcase set
ships is marked there. Building a new package's reference gallery and then its showcases
becomes the default order, and `CLAUDE.md` and `docs/pattern.md` say so.

## Out of scope

A cross-package `#/showcases` page: it is filed as an idea, and pays off once several
packages have showcases.
