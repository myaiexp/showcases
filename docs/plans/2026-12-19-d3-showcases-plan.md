# D3 Showcases Implementation Plan

**Goal:** Twelve original D3 showcases (explorable explanations and data stories), landed in three
batches of four.

**Architecture:** The D3 stage gains a fill mode (`packages/d3/shared/fill.ts`, `stage.ts`) so a
showcase owns its whole mount element and lays out on resize, plus bundled fonts
(`shared/fonts.ts`). Each piece is a showcase folder with a D3-free-of-DOM model module (tested in
node), view files that draw with D3 into SVG or canvas, `card.ts` for the card's script and
`main.ts` wiring. Design: `docs/plans/2026-12-19-d3-showcases-design.md`.

**Tech Stack:** d3 7.9.2, TypeScript, SVG and Canvas 2D, vitest (node environment), Vite.

---

## Conventions for every piece task

- Scaffold: `pnpm new-showcase d3 <slug> "<Title>"`, then fill `showcase.ts` (summary, tags = the
  docs' API names composed, docs = `repo/docs/d3-*/….md` files actually used, `added: '2026-12-19'`).
- Read before building: `docs/showcases.md`, `packages/d3/shared/traps.md`, the design doc's
  "Shared rules for every piece" and the piece's own section, `packages/d3/shared/stage.ts`
  (fill mode), `packages/d3/shared/data.ts` when the piece uses its data.
- Files: `main.ts` (`createStage(el, ctx, setup, { fill: true })`), model module(s) named in the
  task (no DOM, no `document`/`window`), `view*.ts`, `controls.ts` where needed, `card.ts`,
  `data.ts` (authored copy, presets, names), `style.css` (one block under
  `[data-example='d3/<slug>']`, no `@keyframes`). Every file ≤ 300 lines with a one-line header.
- Purity: read only `packages/d3/docs/` and `node_modules/d3*/`. No community examples.
- Tests import only model modules (vitest runs in node): `test/d3-<slug>.test.ts`.
- Do not add `lead` to `package.ts`: it lands with batch 3, once every slug exists.
- Verification per task: `pnpm check:pkg d3` passes for this piece's files and its test (errors in
  a sibling piece being built at the same time are not yours; report them, don't fix them).
  Implementers do not start a dev server or a browser (the orchestrator verifies in one).

## How a piece's `main.ts` is wired

1. `return createStage(el, ctx, async (stage) => { … }, { fill: true })`. Build the DOM once
   inside `stage.root`: the graphic (`d3.create('svg')` appended to the root, or `stage.canvas()`),
   and in the full view the piece's own panel and controls. Give the root `tabindex="0"` in the
   full view if the piece has keys.
2. `layout()` reads `stage.width`/`stage.height`, decides wide (≥ 720) or stacked, sets every
   scale range and position, and redraws without transitions; call it once and register it with
   `stage.onResize(layout)`.
3. **Card** (`stage.preview`): no listeners and no controls; `card.ts` exports
   `runCard(stage, piece)` that drives the model on `stage.every` (or programmatic behaviour
   calls) in a loop that resets.
4. **Full view**: d3-drag/zoom/brush on the marks; HTML controls styled as part of the piece;
   window listeners removed in `stage.onCleanup`; timers via `stage.own`/`stage.every`.

## Task 1: Stage fill mode and fonts [Mode: Direct]

**Files:**
- Create: `packages/d3/shared/fill.ts`, `packages/d3/shared/fonts.ts`
- Modify: `packages/d3/shared/stage.ts`, `packages/d3/shared/stage.css`, `packages/d3/shared/traps.md`,
  `docs/package-rules.md` (D3 entry)

**Contracts:**

```ts
// fill.ts
export interface FillFrame { width: number; height: number; observe(onChange: (w: number, h: number) => void): void; release(): void }
export function createFillFrame(el: HTMLElement, root: HTMLElement): FillFrame; // root absolute inset 0 inside el
// stage.ts additions
interface StageOptions { fill?: boolean }
interface Stage { readonly width: number; readonly height: number; onResize(fn: (w: number, h: number) => void): void }
// fonts.ts
export function loadFonts(): Promise<void>; // Lora 400/700/400i + Inter variable as FontFaces
```

**Constraints:** reference examples behave exactly as before (fixed box, bar, replay). In fill
mode: no bar, no replay, canvases made by `stage.canvas()` are resized before `onResize` fns run.

**Verification:** `pnpm check:pkg d3`; existing d3 cards still OK on `/dev/cards.html?pkg=d3`.

## Batch 1 (Tasks 2–5) [Mode: Delegated], one task per piece

- **Task 2 `votes-to-seats`**: `apportion.ts`
  (`dhondt(votes: number[], seats: number): number[]`, `sainteLague(...)`, `hare(...)`, ties by
  votes then index), `chamber.ts` (`chamberSeats(n: number): { x: number; y: number; row: number }[]`
  in a unit half disc, ordered left to right by angle), `districts.ts`
  (`districtVotes(shares: number[], plan: DistrictPlan, seed: number)`). Test
  `test/d3-votes-to-seats.test.ts`: D'Hondt on votes [100000, 80000, 30000, 20000] with 8 seats
  gives [4, 3, 1, 0]; Sainte-Laguë and Hare on the same input both give [3, 3, 1, 1];
  every method sums to the seat count; one seat goes to the plurality winner; chamberSeats(200)
  has 200 points inside the half disc with distinct positions.
- **Task 3 `true-size`**: `move.ts` (`moveTo(feature, target: [lon, lat]): Feature` via
  `geoRotation` composing the rotation that takes the centroid to the target,
  `apparentScale(lat: number): number` for Mercator = 1/cos²). Test `test/d3-true-size.test.ts`:
  geoArea before and after a move agree within 1e-9 for three countries from world-atlas
  (import the JSON directly), centroid after the move within 0.5° of the target, apparentScale(0) = 1,
  apparentScale(60) ≈ 4.
- **Task 4 `outbreak`**: `town.ts` (`buildTown(seed): { n: number; links: [number, number][]; home: number[]; hood: number[] }`)
  and `sir.ts` (`step(state, links, p: number, days: number, rand: () => number): State`, states
  0 S, 1 I, 2 R, 3 V). Test `test/d3-outbreak.test.ts`: same seed same town and same run; V never
  changes; S+I+R+V constant; with p tiny the outbreak dies out on the test seed; infection only
  crosses links.
- **Task 5 `record-money`**: `story.ts` (`series(rows: RiaaRow[])` with `import type` from `shared/data.ts` so node never evaluates its `import.meta.glob`, returning `{ years: Date[]; groups: string[];
  byGroup: Map<string, number[]>; total: number[] }`, `CHAPTERS` with a `view` field from a closed
  union, `peak(...)`, `trough(...)` after the peak). Test `test/d3-record-money.test.ts`: group values
  sum to total per year (reads the vendored CSV with `node:fs` and `d3.csvParse(text, d3.autoType)`);
  peak year is 1999; every chapter's view is in the union.

**Batch landing [Mode: Direct]:** orchestrator verifies per `docs/showcases.md` § Verifying a batch
(cards page, 1280/390 screenshots, one touch-emulated interaction each), dispatches one reviewer
for the batch, fixes, commits `feat(d3): …` and runs `deploy`.

## Batch 2 (Tasks 6–9) [Mode: Delegated]

- **Task 6 `margin-of-error`**: `poll.ts` (`makeCity(n, share, seed): Uint8Array`,
  `poll(city, n, rand): { p: number; lo: number; hi: number }`, `marginOfError(p, n)` = 1.96√(p(1−p)/n)).
  Test: margin for n=400, p=0.5 ≈ 0.049; quadrupling n halves it; 2,000 polls at n=500 cover the truth
  in 93–97% of cases on the test seed.
- **Task 7 `coffee-catchment`**: `market.ts` (`residents(seed, n): Float64Array` of xy in a unit square,
  `shares(residents, shops: [number, number][]): number[]` via `Delaunay.find`,
  `bestResponse(residents, shops, i, grid): [number, number]`). Test: shares sum to n;
  bestResponse's score ≥ the current one; deterministic.
- **Task 8 `daylight`**: `sun.ts` (`declination(dayOfYear): number` in degrees,
  `subsolar(date: Date): [lon, lat]`, `dayLength(lat, dayOfYear): number` in hours, 0..24). Test:
  dayLength counts the sun centre above −0.833° (the sunrise convention); equinox (day 80) day length within 0.5 h of 12 at latitudes −60..60; day 172 at 70°N = 24;
  day 355 at 70°N = 0; |declination| ≤ 23.45.
- **Task 9 `crater-trail`**: `terrain.ts` (`heightAt(v: Volcano, x, y)` bilinear in grid units,
  `sampleRoute(points, step)`, `routeStats(samples, v, cell = 10)` → distance, ascent, descent,
  max grade, `naismith(km, ascentM)` hours). Test: heightAt on grid points equals the value;
  a route along a constant-height synthetic grid has zero ascent; naismith(5, 600) = 2.

## Batch 3 (Tasks 10–13) [Mode: Delegated]

- **Task 10 `small-world`**: `graph.ts` (`ring(n, k)` with k the total degree, `rewire(edges, p, seed)`, `shortestPath(adj, a, b)`,
  `avgPathLength(adj)`, `clustering(adj)`). Test: ring(60,4) clustering = 0.5; rewire keeps edge
  count; shortestPath on ring(10,2) from 0 to 5 has 5 steps; no self-loops or duplicate edges.
- **Task 11 `checkout-lines`**: `queue.ts` (`arrivals(seed, rate, minutes)`,
  `simulate(arrivals, tills, mode: 'lines' | 'snake'): { wait: number[]; till: number[]; start: number[]; end: number[] }`).
  Test: deterministic; every customer served once; snake serves in arrival order; mean wait at
  ρ=0.9 > at ρ=0.6 for the test seed.
- **Task 12 `disk-map`**: `fs.ts` (`makeDisk(seed): DiskNode` tree with sizes on files) and
  `tree.ts` (`remove(root, path)`, `restore(root, path, node)`). Test: deterministic; folder
  sizes are sums; remove then restore deep-equals the original; ~3,000 files.
- **Task 13 `palette-lab`**: `vision.ts` (`simulate(color, kind: 'protan' | 'deutan' | 'tritan')`,
  `contrast(a, b)` WCAG ratio, `lightnessProfile(interpolator, n)`). Test: contrast(black, white) = 21;
  grey stays grey (channel spread < 2) under each simulation; grey ramp profile is monotonic.

Batch 3 landing also adds `lead` to `packages/d3/package.ts` in the design's order and marks D3
`✅ showcases (12)` in `docs/package-showcase-list.md`.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents
