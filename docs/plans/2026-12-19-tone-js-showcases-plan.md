# Tone.js Showcases Implementation Plan

**Goal:** Twelve original Tone.js showcases (playable instruments, generative music, live visuals)
with silent offline-rendered cards, landed in three batches of four.

**Architecture:** A small shared layer in `packages/tone-js/shared/` (replay, live, ears, fft,
canvas, globals) keeps cards silent by rendering a scripted performance with `Tone.Offline` and
replaying cues and analysis; each piece is a showcase folder with an `engine.ts` (all Tone
nodes, time-taking methods), a canvas view, Tone-free logic modules with tests, and `main.ts`
wiring live input or the card replay. Design: `docs/plans/2026-12-19-tone-js-showcases-design.md`.

**Tech Stack:** Tone.js 15.1.22, TypeScript, Canvas 2D, vitest (node environment; logic modules never import `tone`), Vite.

---

## Conventions for every piece task

- Scaffold: `pnpm new-showcase tone-js <slug> "<Title>"`, then fill `showcase.ts` (summary,
  tags = the Tone APIs composed, docs = `repo/Tone/...ts` and wiki `repo/*.md` files actually used,
  `added: '2026-12-19'`).
- Files: `main.ts` (mount: card path via `renderPreview`, live path via `openLive`), `engine.ts`
  (`build()` + methods taking `time`), `perform.ts` (the card's scripted performance), `view.ts`
  (canvas drawing; never imports `tone`), Tone-free logic module(s), `data.ts` (original
  patterns/presets), `ui.ts` for DOM controls where needed, `style.css` (one block under
  `[data-example='tone-js/<slug>']`, no `@keyframes`). Every file ≤ 300 lines with a one-line
  header comment.
- Read before building: `packages/tone-js/shared/stage.ts` trap list, `docs/showcases.md`,
  the design doc's "Shared rules for every piece" and the piece's own section.
- Purity: read only `packages/tone-js/docs/` and `node_modules/tone/`.
- `engine.ts` never creates a node, calls `Tone.now()` or `Tone.getTransport()` inside a Transport,
  Loop, Part or Sequence callback: only the callback's `time` and nodes made in `build()`.
- Tests import only Tone-free modules (vitest runs in node).
- Do not add `lead` to `package.ts`: it lands with batch 3, once every slug exists.
- Verification per task: `pnpm check:pkg tone-js` passes for this piece's files and its test.
  Implementers do not start a dev server or a browser (the orchestrator verifies in one).

## How a piece's `main.ts` is wired

The shape every piece follows (names are the piece's own):

1. Build the DOM once: a root (`position: relative; width: 100%; height: 100%`, `tabindex="0"` in
   the full view), `fitCanvas(stageEl, { maxDpr: preview ? 1.5 : 2 })`, the view, and in the full
   view the piece's own controls. Start the view's rAF at once, so the scene is alive (idle
   animation) while a card renders or before audio is unlocked.
2. **Card** (`ctx.preview`): `const replay = await renderPreview({ seconds, signal, build, perform })`.
   On null, return the cleanup. Each frame: `const t = replay.tick()`, then draw from `t`, the
   cues' effects and `replay.ears`; reset the scene when `replay.loops` changes. No listeners.
3. **Full view**: `const live = await openLive(signal)` (null → return the cleanup), then
   `const engine = await build()`, `const ears = liveEars(engine.out)`. The first gesture calls
   `void live.unlock()` synchronously inside its handler, then plays. Played notes use
   `Tone.immediate()`; Transport callbacks reach the view through `live.show(time, fn)`.
   Listeners are added with one `AbortController`'s signal.
4. **Cleanup** (idempotent; the host runs it even when the mount resolves after unmount): cancel
   the rAF, abort listeners, disconnect observers, stop and cancel the Transport and dispose
   Loops/Parts/Sequences, then `ears.dispose()` (before the node it taps), the engine's nodes,
   `live.dispose()`, `fit.dispose()`, and remove the root. Register cleanup on `signal` and wrap
   the async part of the mount so a rejected `renderPreview`/`openLive`/`build()` still runs it.

## Task 1: Shared showcase layer [Mode A: Direct]

**Files:**
- Create: `packages/tone-js/shared/globals.ts`, `fft.ts`, `ears.ts`, `replay.ts`, `live.ts`, `canvas.ts`
- Modify: `packages/tone-js/shared/stage-live.ts` (import `resetGlobals` from globals.ts),
  `packages/tone-js/shared/render.ts` (optional `sampleRate`), `packages/tone-js/shared/stage.ts`
  (two traps: `Tone.immediate()` for played notes; never `getListener()`),
  `docs/package-rules.md` (Tone.js entry: showcases build on replay/live/ears)
- Test: `test/tone-js-fft.test.ts`

**Contracts:**

```ts
// fft.ts
export function fftDb(samples: Float32Array, out: Float32Array): Float32Array; // out.length = samples.length / 2, Blackman window, dB of bin amplitude
// ears.ts
export interface Ears { waveform(): Float32Array; spectrum(): Float32Array; level(): number; readonly sampleRate: number }
export function bands(ears: Ears, n: number, lo?: number, hi?: number): Float32Array; // 0..1, log-spaced, dB −90..−10
export function liveEars(node: Tone.ToneAudioNode): Ears & { dispose(): void };
// replay.ts
export type Show = (time: number, fn: () => void) => void;
export interface Replay { readonly seconds: number; readonly ears: Ears; readonly loops: number; tick(): number }
export function renderPreview<G>(o: { seconds: number; channels?: 1 | 2; signal: AbortSignal;
  build(): G | Promise<G>; perform(g: G, show: Show): void; dispose?(g: G): void }): Promise<Replay | null>;
// live.ts
export interface Live { show: Show; unlock(): Promise<void>; readonly unlocked: boolean; dispose(): void }
export function openLive(signal: AbortSignal): Promise<Live | null>; // null if aborted while waiting for idle()
// canvas.ts
export interface Fit { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; readonly w: number; readonly h: number; readonly dpr: number; onResize(fn: () => void): void; dispose(): void }
export function fitCanvas(host: HTMLElement, o?: { maxDpr?: number }): Fit;
```

**Test Cases:** `fftDb` of a pure sine at bin k peaks at bin k (±1) and is ≥ 40 dB above bins
far from it; silence gives −Infinity or < −150 dB everywhere; `bands` maps a fake Ears whose
spectrum is −10 dB everywhere to all ≈ 1 and −90 dB to all ≈ 0. `bands` and the `Ears`
interface live in `fft.ts` (re-exported by `ears.ts`) so the test never evaluates `tone`.

**Verification:** `pnpm check:pkg tone-js` passes, existing reference cards unaffected.

## Batch 1 (Tasks 2–5) [Mode B: Delegated], one task per piece

Each task builds its piece per the design doc's section and the conventions above.

- **Task 2 `groovebox`**: logic `pattern.ts` (step grid model, pattern slots, bass degree → note,
  narrow/wide layout decision). Test `test/tone-js-groovebox.test.ts`: toggling a step, bass
  degree mapping within the scale, queued pattern switch takes effect on step 0 only.
- **Task 3 `music-box`**: logic `motor.ts` (energy, `bpmAt`, `beatsAt(t)`, stop time) and
  `pins.ts` (pin grid ↔ Part events `{ time: ticks/"0:0:n", tine }`). Test
  `test/tone-js-music-box.test.ts`: a full wind yields bpm decreasing monotonically to the floor,
  `beatsAt` is increasing and consistent with ∫bpm/60, stop time finite; pins round-trip.
- **Task 4 `theremin`**: logic `pitch.ts` (x → frequency over 3 octaves; snap to scale) and
  `gesture.ts` (scripted card paths as functions of time). Test `test/tone-js-theremin.test.ts`:
  x=0 and x=1 map to the range ends, snap returns scale frequencies, paths stay in [0,1].
- **Task 5 `bounce-garden`**: logic `sim.ts` (fixed-step 1/240 physics, ledges, drops, impact
  events) and `scale.ts` (ledge length → note). Test `test/tone-js-bounce-garden.test.ts`:
  identical inputs give identical impacts; stepping frame by frame to t gives the same impacts
  as one pre-simulation to t; longer ledge gives lower or equal pitch.

**Batch 1 landing [Mode A: Direct]:** orchestrator verifies per `docs/showcases.md` § Verifying a
batch (cards page, 1280/390 screenshots, one touch-emulated interaction each), dispatches one
reviewer for the batch, fixes, commits `feat(tone-js): ...` and runs `deploy`.

## Batch 2 (Tasks 6–9) [Mode B: Delegated]

- **Task 6 `tide-pool`**: logic `harmony.ts` (progression, chord tones per register, pebble
  radius → tone). Test: every chord tone returned is in the current chord; radius mapping monotone.
- **Task 7 `vowel-choir`**: logic `formants.ts` (vowel table, puck → F1..F3 interpolation, mouth
  shape from F1/F2). Test: puck exactly on a vowel returns that vowel's formants; values stay
  between table extremes.
- **Task 8 `storm-jar`**: logic `weather.ts` (intensity → rain level, droplet probability, wind
  depth, thunder probability; strike distance → delay and darkness). Test: monotone mappings,
  thunder probability 0 at intensity ≤ 0.6.
- **Task 9 `grain-field`**: logic `grains.ts` (window position/mirroring for reverse, spark rate
  from grainSize/playbackRate, pitch snapping). Test: mirrored window stays inside the buffer;
  spark rate formula; snapped detunes are multiples of 700/1200 cents as designed.

**Batch 2 landing:** as batch 1.

## Batch 3 (Tasks 10–13) [Mode B: Delegated]

- **Task 10 `patch-bay`**: logic `patch.ts` (modules, jacks, connection validity, cycle rule
  through Delay, presets). Test: output→input only; a delay-free cycle is refused, a cycle
  through Delay is allowed; presets are valid; a preset's patch resolves to the expected (source, destination) node pairs.
- **Task 11 `euclid-orbits`**: logic `euclid.ts` (Bjorklund k/n with rotation). Test: E(3,8) =
  x..x..x., E(5,8) has 5 hits evenly spread, rotation shifts, k=0 and k=n edge cases.
- **Task 12 `life-score`**: logic `life.ts` (step with/without wrap, column → notes with one bass
  note). Test: blinker oscillates, glider translates, a column with two bass-zone cells yields one
  bass note (the lowest).
- **Task 13 `firefly-field`**: logic `flight.ts` (paths, head-space rotation, projection). Test:
  rotating the head by θ rotates head-space positions by −θ; paths bounded; projection puts a point straight ahead at screen centre and behind-the-head points off screen. Before the card is built, confirm HRTF renders in the 22050 Hz offline context; if not, cards use `equalpower`.

**Batch 3 landing:** as batch 1, plus `docs/package-showcase-list.md` marks Tone.js
`✅ showcases (12)` and `packages/tone-js/package.ts` gets `lead` in the design's order.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents
