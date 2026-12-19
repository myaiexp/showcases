# Phaser Showcases Implementation Plan

**Goal:** Twelve original Phaser showcases, each a small complete game, landed in three batches of
four after a shared fill-mode stage and game layer.

**Architecture:** The fill frame moves to `src/stage/fill.ts` (D3 and Paper.js keep working on it).
The Phaser stage gains `fill: true` (scale NONE, game size = box × `res`, zoom `1/res`, resized on
`ResizeObserver`), and `packages/phaser/shared/game/` holds the small shared game modules (view,
text, fonts, stick, best, flow, normals). Each game is a showcase folder with Phaser-free model
modules (tested in node), a world scene and a parallel HUD scene, an autopilot and code-drawn
textures. Design: `docs/plans/2026-12-19-phaser-showcases-design.md`.

**Tech Stack:** Phaser 4.2.1 (WebGL), TypeScript, vitest (node environment), Vite.

---

## Conventions for every game task

- Scaffold: `pnpm new-showcase phaser <slug> "<Title>"`, then fill `showcase.ts` (summary of the
  game as a player meets it, tags = the docs' API names composed, docs = vendored files actually
  used under `repo/skills/…`, `repo/docs/…`, `repo/src/**/typedefs/…`, `added: '2026-12-19'`).
- Read before building: `docs/showcases.md`, `packages/phaser/shared/traps.md`, the design doc's
  "The stage in fill mode", "Shared rules for every game" and the game's own section,
  `packages/phaser/shared/stage.ts` and every file in `packages/phaser/shared/game/`.
- Purity: read only `packages/phaser/docs/` and `node_modules/phaser/` (source and `types/`).
  No community examples, no phaser.io examples. Genres only; no recreation of a specific game.
- Files: `main.ts` (`createStage(el, ctx, { fill: true })`; `stage.own(new Phaser.Game({
  ...stage.config, physics?, scene: [World, Hud] }))`; `return stage.dispose`), `scene-world.ts`,
  `scene-hud.ts` (more scene files if needed), model modules named in the task (no Phaser, no DOM),
  `autopilot.ts`, `textures.ts`, `showcase.ts`. Every file ≤ 300 lines, one-line header comment.
- The world scene fits its camera with `fitCamera` from `onResize`; the HUD scene calls
  `hudCamera(this)` and lays out in CSS pixels from `onResize`; text through `label()`.
- Flow through `createFlow`: card = autopilot forever, score only, no storage; full view = attract
  (autopilot under the title panel: title, one-line goal, controls for touch or mouse/keys, best)
  → first tap/click plays → over panel (score, best, "Tap to play again"). Best via `best.ts`,
  human runs only.
- **Wiring.** `main.ts` is async and creates, in order: the stage, `await loadFonts()`, then
  `if (stage.disposed) return stage.dispose;` (a card can unmount during the await), then the flow
  (`createFlow({ slug, preview: stage.preview })`), then `stage.own(new Phaser.Game({ ...stage.config,
  scene: [new World(game), new Hud(game)] }))` where `game: GameCtx = { flow, stage }` and each
  scene class takes it in its constructor (`super('world')`, then assign the field; no parameter
  properties). It ends `return stage.dispose`. Each game defines one `Intent` type (what a player
  can ask for this tick: a move vector, an aim, `fire`, `drop`, …). `input.ts` turns keys,
  pointer and sticks into an `Intent`; `autopilot.ts` exports `think(view: <the game's read-only
  state>): Intent`. The world scene's `update` does `const intent = flow.auto ? think(view) :
  human.read()` and applies it the same way either way. On `flow.on` events the world resets a
  round (`attract`, `play`) or freezes (`over`); the HUD shows the title panel (`attract`, full
  view only), the score (`play`, and always in a card) or the over panel (`over`). A tap or click
  in the HUD calls `flow.play()` from `attract` or `over`. A game that needs two touches at once
  sets `input: { ...stage.config.input, activePointers: 3 }` (the offline test requires the spread).
- Pools sized at boot; particles have `maxParticles`; nothing grows across rounds.
- Tests: `test/phaser-<slug>.test.ts` imports only model modules.
- Do not edit `package.ts` (`lead`) or shared files; report anything shared that is missing.
- Verification per task: `pnpm check:pkg phaser` passes for this game's files and test (errors in
  a sibling game being built at the same time are not yours: report them, don't fix them).
  Implementers do not start a dev server or browser; the orchestrator verifies in one.

## Task 0: Fill frame to `src/stage/fill.ts` [Mode: Direct]

**Files:** Create `src/stage/fill.ts` (the D3 file, unchanged API). Delete `packages/d3/shared/fill.ts`
and point `packages/d3/shared/stage.ts` at `@/stage/fill.ts`. Rewrite `packages/paper-js/shared/fill.ts`
as a wrapper (creates the frame div, calls the shared function, returns `{ ...frame, frame }`).

**Contracts:** `createFillFrame(el: HTMLElement, root: HTMLElement): FillFrame` with
`{ width; height; observe(onChange); release() }`, exactly as D3's today. Paper.js's
`createFillFrame(el, background): FillFrame & { frame: HTMLDivElement }` unchanged for its callers.

**Verification:** `pnpm cards:snapshot` for d3 and paper-js before the change; after it
`pnpm check:pkg d3 paper-js` (brings in the whole-repo tsc because `src/` changed) and
`pnpm cards:compare` show no differences. Commit on its own.

## Task 1: Phaser fill stage and shared game layer [Mode: Direct]

**Files:**
- Modify: `packages/phaser/shared/stage.ts` (fill option), `packages/phaser/shared/traps.md`,
  `docs/package-rules.md` (Phaser entry), `test/phaser-offline.test.ts` (scan every `.ts` under
  `shared/` recursively).
- Create: `packages/phaser/shared/game/{view,text,fonts,stick,best,flow,normals}.ts`,
  `test/phaser-game-shared.test.ts` (flow and normals, which are pure).

**Contracts:**

```ts
// stage.ts
interface StageOptions { height?: number; hint?: string; fill?: boolean }
interface Stage { /* existing */ res: number; readonly width: number; readonly height: number }
// fill: root absolute inset 0 via createFillFrame; config.scale = { mode: NONE, width: w*res,
// height: h*res, zoom: 1/res }; observe → game.scale.resize(w*res, h*res) for every owned game;
// full view: tabindex 0, focus on pointerdown, touch-action none; card: neither. say/controls no-op.
// res = preview ? 1 : Math.min(devicePixelRatio || 1, 2).

// game/view.ts
interface Screen { width: number; height: number; res: number } // CSS px
screenOf(scene: Phaser.Scene): Screen
fitCamera(cam: Phaser.Cameras.Scene2D.Camera, rect: { x: number; y: number; width: number; height: number }, pad?: number): number // returns zoom
hudCamera(scene: Phaser.Scene): void // main camera zoom = res, origin 0, scroll 0
onResize(scene: Phaser.Scene, fn: (s: Screen) => void): void // calls now, on scale resize; off on shutdown

// game/text.ts
label(scene, x, y, text: string, style?: Phaser.Types.GameObjects.Text.TextStyle): Phaser.GameObjects.Text
// Inter, resolution = res; FONT = "Inter, system-ui, sans-serif"

// game/fonts.ts
loadFonts(): Promise<void> // bundled Inter variable via FontFace (`?url` import, which the offline
// test's asset-file pattern does not match); never rejects: on failure the system face is used

// game/stick.ts
class Stick { constructor(scene, zone: (s: Screen) => Rect, opts?: { radius?: number; tint?: number })
  readonly x: number; readonly y: number; readonly active: boolean; destroy(): void }
// claims the first pointer with `pointer.wasTouch` that goes down in its zone (a mouse never
// shows it), draws base+knob in that (HUD) scene, releases on that pointer's up

// game/best.ts
readBest(slug: string): number | null; writeBest(slug: string, score: number): boolean // true if new best

// game/flow.ts
type Phase = 'attract' | 'play' | 'over';
interface Flow { phase: Phase; auto: boolean; on(fn: (p: Phase) => void): () => void;
  play(): void; over(score: number): { best: number | null; isNew: boolean }; attract(): void }
createFlow(o: { slug: string; preview: boolean; storage?: Pick<Storage, 'getItem' | 'setItem'> | null }): Flow
// Starts in 'attract' with auto true. `auto` is true in every phase except 'play', and play() is
// the only way it becomes false; play() is a no-op in preview. over(score):
// - while auto (card or attract): touches no storage, returns { best: null, isNew: false } and
//   emits 'attract' again, so the game starts a fresh autopilot round (the attract loop);
// - while playing (full view): writes the best if higher, sets phase 'over' and emits it.
// attract() returns to the attract loop (unused by the games today, kept for an idle timeout).
// `storage` defaults to localStorage when available, null in preview.

// game/normals.ts
normalsFromHeight(src: ImageData, strength?: number): ImageData // Sobel; flat grey → (128,128,255)
normalCanvas(height: HTMLCanvasElement, strength?: number): HTMLCanvasElement
```

**Test Cases** (`test/phaser-game-shared.test.ts`):
- flow: a preview flow is `auto`, never calls `storage.setItem`, and `over()` returns to an auto run.
- flow: full view `attract → play` sets `auto` false; `over(10)` writes, `over(5)` does not; an
  autopilot run's `over(99)` never writes.
- normals: a flat height map gives (128, 128, 255) everywhere; a ramp rising to the right tilts
  every interior normal's x the same way.

**Verification:** `pnpm check:pkg phaser`. Before any game is dispatched, a throwaway probe
showcase (not committed) proves the layer in the dev server: on the cards page it fills the
560 × 320 box and unmounts cleanly; in the full view, resizing from 1280 to 390 wide keeps the
canvas filling the box, a tap at `res` 2 lands on the right world point (a marker drawn there),
the HUD text is sharp, and an emulated touch makes the `Stick` appear and report a vector.

## Tasks 2–5: Batch 1 [Mode: Delegated, parallel]

One implementer per game, design doc § Batch 1 is the spec. Model contracts and tests:

- **Task 2 `neon-arena`.** `waves.ts`: `waveSpec(n: number, seed: number): { kind: 'drifter' |
  'splitter' | 'dasher' | 'turret'; count: number }[]`, `spawnPlan(n, seed, portals)` (time + portal
  per enemy). `steer.ts`: `repel(self, threats, radius): Vec`, `leadAim(from, speed, target, vel):
  Vec | null`. Tests: budgets (Σ count × cost) strictly grow with n; n % 5 === 0 has turrets;
  `leadAim` intercepts a constant-velocity target within 1px; `repel` points away from a lone threat.
- **Task 3 `harbour-crane`.** `swing.ts`: `pendulumX(t, len, amp, phase): number`,
  `landingX(state, fallTime): number`, `dropScore(offset, combo): { points; combo; clean }`,
  `windAt(level): number`. Tests: prediction within 4px of a stepped pendulum sim; clean drops
  grow the combo, a sloppy one resets it; wind is 0 below ten containers and rises after.
- **Task 4 `reef-match`.** `board.ts`: `findMatches(b): Match[]` (with special kind), `swap`,
  `isValidSwap`, `collapse(b): Move[]`, `refill(b, bag): void`, `hasMove(b)`, `reshuffle(b, rng)`;
  `levels.ts`. Tests: row and column lines; an L/T makes a bomb, five a whirlpool, four a current;
  after collapse no holes; refill makes no ready match; reshuffle always has a move.
- **Task 5 `greenhouse`.** `sokoban.ts`: `parse(map): State`, `step(s, dir): State | null`,
  `undo`, `isSolved`; `solve.ts`: `solve(s, limit?): Dir[] | null` (BFS over pushes, dead-square
  pruning); `levels.ts`: ten `{ name; map; par }`. Tests: every level solves within `par`; undo
  restores exactly; pushes into walls or pots are refused.

## Task 6: Land batch 1 [Mode: Direct]

`docs/showcases.md` § Verifying a batch: check:pkg, cards page OK and no CLEANUP-THROW,
screenshots at 1280 and 390, one touch interaction per game (leaves attract, HUD changes), one
`reviewer` over the batch's diff, fixes, add the four slugs to `lead` in `package.ts` (before the
Highlights, keeping the design's relative order), commit, `deploy`.

## Tasks 7–10: Batch 2 [Mode: Delegated, parallel]

- **Task 7 `rooftop-golf`.** `holes.ts`: nine `{ name; map; par; waypoints }` (map chars: wall,
  floor, sand, water, slope arrows, mover tracks, tee, cup); `shot.ts`: `shotVelocity(drag, max)`,
  `scoreWord(strokes, par)`, `card(totals)`. Tests: each hole has one tee, one cup, waypoints on
  floor tiles; power clamps at max; scorecard sums; words for −2…+3.
- **Task 8 `moth-pinball`.** `table.ts`: a pure state machine `createTable()` with `hit(id)`,
  `drain()`, `tick(ms)` returning events (`lantern`, `lock`, `multiball`, `ballSave`). Tests: a
  full drop-target bank lights the lantern and resets; two locks start multiball; a drain inside
  the save window returns the ball; bonus multiplier caps.
- **Task 9 `thermals`.** `flight.ts`: `step(state, input, dt): State` (lift, drag, dive);
  `terrain.ts`: `heightAt(x, seed)`, `thermalsIn(x0, x1, seed)`. Tests: level glide sinks slowly;
  diving raises speed; pulling up trades speed for height; terrain continuous across chunk seams.
- **Task 10 `after-hours`.** `grid.ts`: `astar(grid, from, to, cost?)`; `vision.ts`:
  `inCone(guard, point)`, `lineOfSight(a, b, walls)`, `visibilityPolygon(origin, walls, range)`;
  `levels.ts`. Tests: A* shortest on open and walled grids; walls block sight; a point behind a
  guard is unseen; every level's exit and artworks are reachable.

## Task 11: Land batch 2 [Mode: Direct]

As Task 6, inserting batch 2's slugs into `lead` so the showcases keep the design's relative order.

## Tasks 12–15: Batch 3 [Mode: Delegated, parallel]

- **Task 12 `lantern-caves`.** `cave.ts`: `generate(seed, cols, rows): { grid; start; lift;
  crystals; lamps; path }`. Tests: deterministic; start reaches lift (flood fill over walkable
  with jump reach); twelve crystals all reachable; lamps spaced along the path.
- **Task 13 `hedgerow`.** `waves.ts` (`wave(n)` → beetle list with hp/speed), `plots.ts`
  (`coverage(plot, range, pathSamples)`), `economy.ts` (`cost`, `upgradeCost`, `sellValue`).
  Tests: coverage highest at bends; wave hp grows; sell refunds the stated share.
- **Task 14 `gravel-rally`.** `car.ts` (`step(car, input, surface, dt)`), `track.ts`
  (`makeTrack(seed)`, `progressAt(track, x, y)`, checkpoints), `ghost.ts` (`record`, `sample`,
  cap). Tests: straight-line top speed; a lap counts only after every checkpoint in order; ghost
  caps frames.
- **Task 15 `starfall`.** `storm.ts` (`buildStorm(seed): Spark[]` sorted by spawn), `sparks.ts`
  (`posAt(spark, t)` matching the shader formula in the design, `window(sparks, t, life)`,
  `hits(sparks, window, p, r)`, `grazes`). Tests: `posAt` equals `base + amp × ((t − creation) /
  duration)` for built members; the window holds exactly the live sparks; a still comet in a
  curtain is hit.

## Task 16: Land batch 3 and close [Mode: Direct]

As Task 6, then `docs/package-showcase-list.md` marks Phaser `✅ showcases (12)` with the twelve
names, and `lead` is the design's full order.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents
