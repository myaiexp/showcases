# Shared stage lifecycle and controls core

Date: 2026-11-29. Fixes audit findings #13641 (stage lifecycle copied into ~40 stage.ts
files) and #13642 (46 parallel controls.ts files). Approach approved by Mase: **one shared
core in `src/`, each package's `shared/stage.ts` and `shared/controls.ts` rebuilt on it,
example-facing signatures unchanged** (no edits to the ~6,000 example files that call them).
A full API rewrite of the examples was considered and rejected: ~14,000 call sites, every
gallery's source view changes, and it conflicts with every gallery session running meanwhile.

## What the surveys found

Two read-only surveys covered all 50 `shared/stage.ts` and 47 `shared/controls.ts` files.

**Stage lifecycles** fall into ~8 families that differ only by drift:

- `every`/`after`: guarded at registration, at fire time, both, or neither. Some catch errors
  with a label, most let them escape.
- `wait`: rejects with a package-local `STOPPED` symbol (16 packages), rejects AbortError
  (leafer-ui), resolves when disposed (dotlottie, party-js, mosaic-vgplot), or never settles
  (fabric, paper-js).
- `onDispose` callbacks run reversed or forward, with or without try/catch. Some packages run
  a callback registered after dispose immediately; others drop it.
- `ctx.signal` is wired by a listener that calls `dispose()`, or only through the cleanup the
  example returns. Three async stages attach the listener after an `await`, so an unmount
  during that await is caught only by the returned cleanup.
- `dispose()` is not idempotent in postprocessing, babylon-js, spark, chart-js, d3 and g2.
- leafer-ui's `wait` leaks one rejecter per call.

**Controls** render 7 DOM shapes:
- a value merged into the label span (`"Speed 1.5"`);
- a separate `<output>`;
- a bare text label before the input;
- a checkbox before or after its text.

44 of 47 files never remove listeners. That is harmless: every listener sits on an element
inside the stage wrapper, which is removed on dispose and then collected. Argument orders
differ, for example `select(..., value, onChange)` against `select(..., onChange, value)`.

Full survey notes are not kept: they describe the drift this design removes.

## Decisions

1. **One behaviour, not a configurable core.** Matching each package exactly would need ~10
   options (guard mode, `wait` settling, cleanup order, try/catch, run-if-late). The
   variation is accidental, so the core implements the correct behaviour once and packages
   converge on it. The only per-package input is a label and an error hook.
2. **Controls converge on one DOM shape** (below). Signatures stay per package; the rendered
   controls change visibly in most galleries: the value moves from the label to an
   `<output>` after the slider, and every button gets base.css `.btn`. Readers moving between
   galleries see one control style, which is the reader-facing half of #13642.
3. **`STOPPED` is one value.** Every package re-exports the core's symbol, so
   `import { STOPPED } from '../../shared/stage.ts'` in examples keeps working, and `===`
   compares the same value page-wide.

## `src/stage/lifecycle.ts`

```ts
export const STOPPED: unique symbol;
export function isStopped(err: unknown): boolean;

export interface LifecycleOptions {
  /** Prefix for logged errors, e.g. 'cosmos.gl'. */
  label: string;
  /** Usually ctx.signal: its abort disposes the lifecycle. */
  parent?: AbortSignal;
  /** Called for an error in a timer, frame or script. Default: console.error(`${label}: ${what} failed`, err). */
  onError?: (err: unknown, what: string) => void;
}

export interface Lifecycle {
  readonly signal: AbortSignal;      // aborts on dispose
  readonly disposed: boolean;
  every(ms: number, fn: (i: number) => void): () => void;
  after(ms: number, fn: () => void): () => void;
  wait(ms: number): Promise<void>;
  frame(fn: (t: number, dt: number) => void): () => void;
  play(script: () => unknown): void;
  onDispose(fn: () => void): void;
  dispose(): void;
}
export function createLifecycle(opts: LifecycleOptions): Lifecycle;
```

Semantics:

- **`every`/`after`**: refuse to register after dispose (return a no-op cancel), skip `fn`
  if disposed when the timer fires, catch a throw and pass it to `onError`. `every`
  passes a 0-based tick count. Both return a cancel function.
- **`wait`**: rejects `STOPPED` at once if disposed, and rejects pending waits with
  `STOPPED` on dispose. A settled wait leaves nothing behind.
- **`frame`**: a requestAnimationFrame loop with `t` (ms, rAF time) and `dt` (seconds,
  unclamped). A throw stops that loop and goes to `onError`; it never re-throws every frame.
  A package whose loop must survive a bad frame catches inside its own callback.
- **`play`**: runs an async script; `STOPPED` and any error after dispose are swallowed,
  any other error goes to `onError`. This is the one place scripts that `await wait()` run.
- **`onDispose`**: callbacks run last-in first-out (`DisposableStack` order), each in its
  own try/catch reported to `onError`. A callback registered after dispose runs at once.
- **`dispose()`**: idempotent. It aborts `signal`, cancels timers and frames, rejects
  waits, then runs `onDispose` callbacks LIFO. `disposed` and `signal.aborted` are already
  true while the callbacks run.
- **Order**: LIFO is a change for packages that run cleanups forward today (the B1–B3 and
  B5 families, such as fabric and force-graph). Each migration reads its package's cleanups
  for an order dependency. A cleanup that must run before an earlier one becomes the
  package's single first-registered teardown, with a comment.
- **`parent`**: the listener is attached in `createLifecycle`, so the lifecycle exists, and
  is wired, before any `await` in an async `createStage`. An already-aborted parent
  disposes at once.

### How a package stage composes it

```ts
const life = createLifecycle({ label: 'cosmos.gl', parent: ctx.signal, onError: report });
life.onDispose(() => { destroyOwned(); wrap.remove(); }); // first registered, runs last
```

- Package-specific members stay in the package: `own`, `device`, `say`, `ghost`, `loop`
  wrappers that clamp `dt` or swap argument order, the `cycle` variants (both are a few
  lines over `play` + `wait`), `side`, `id`.
- Owned things are torn down in an `onDispose` callback registered before anything else.
  That keeps today's "owned after cleanups" order where a package has it.
- A package that needs a different order says so in a comment at the registration.
- `export { STOPPED } from '@/stage/lifecycle.ts'` replaces each local symbol.
- d2's `loadD2` throws the core `STOPPED` instead of `new Error('stopped')`. leafer-ui's
  script helper checks `isStopped` instead of AbortError.

### Changes in `wait` behaviour

In packages whose `wait` resolves or never settles (dotlottie, party-js, mosaic-vgplot,
fabric, paper-js, leafer-ui's AbortError), a rejecting `wait` would make every unguarded
`await stage.wait()` in an example an unhandled rejection after unmount. Each of these
packages is migrated in one of two ways:

- **Converge.** Its script helpers (`repeat`, `script`, `play`) run through `life.play`, and
  `rg` shows no example awaiting `stage.wait` outside them. Then it takes the core behaviour.
- **Adapt.** Examples do await it directly. Then `stage.wait` stays a one-line adapter that
  never settles once stopped, with a comment saying why. The adapter is
  `life.wait(ms).catch(e => isStopped(e) ? new Promise<void>(() => {}) : Promise.reject(e))`.

### Scope

Migrated (42 stages): families with a generic lifecycle, meaning cosmos-gl, leaflet,
infographic, vizzu, vfx-js, fuse-js, papaparse, wretch, zod, tanstack-charts, css-doodle,
d2, penrose, ky, 3d-force-graph, force-graph, globe-gl, cobe, embedding-atlas,
paper-shaders, vstory, zdog, dotlottie, fabric, paper-js, party-js, charming, hyperframes,
leafer-ui, dexie-js, marked, tippy-js, mosaic-vgplot, plotly-js, vega, l7, cesium, d3, g2,
plus the partial ones postprocessing, galacean and tsl-textures (cleanup list and loop;
tsl-textures keeps its `Promise<void>` dispose as a wrapper).

Left alone: babylon-js, playcanvas, spark, chart-js, deck-gl, raylib, tone-js and pizzicato
have no generic lifecycle to share. The iframe hosts (zephyr3d, aframe `host.ts`) deliberately
run timers on the iframe's window, and gsap and motion's `frame.ts` are loaders only.

## `src/ui/controls.ts` (+ `controls.css`)

```ts
export interface Control<V, E extends HTMLElement> { wrap: HTMLLabelElement; input: E; set(v: V): void }

button(bar, { label, onClick, title?, signal? }): HTMLButtonElement
slider(bar, { label, min, max, step, value, format?, onInput, signal? }): Control<number, HTMLInputElement>
toggle(bar, { label, checked, onChange, signal? }): Control<boolean, HTMLInputElement>
select<T>(bar, { label, options: readonly { value: T; label: string }[], value?, onChange, signal? }): Control<T, HTMLSelectElement>
color(bar, { label, value /* #rrggbb */, onInput, signal? }): Control<string, HTMLInputElement>
text(bar, { label, value, onChange, on?: 'input' | 'change' | 'enter', size?, signal? }): Control<string, HTMLInputElement>
```

Canonical DOM, every element created with `bar.ownerDocument` (aframe and zephyr3d bars):

- slider: `label.ctl > span.ctl-name + input[type=range] + output`
- toggle: `label.ctl > input[type=checkbox] + span.ctl-name`
- select, color, text: `label.ctl > span.ctl-name + <control>`
- button: `button.btn[type=button]`

The slider `<output>` shows `format(v)`. The default format uses as many decimals as
`step` has, at most 4.

- **`select`**: uses the option index as the `<option>` value, so `T` can be any type. The
  D family's numeric and object options depend on this.
- **`set(v)`**: updates the input and its readout without calling the handler.
- **`signal`**: optional and passed when the caller has one (the stage's `life.signal`). A
  builder called without one, from an example holding only a bar, relies on the element
  being removed with the stage.
- **Styles**: `controls.css` is global and imported by `controls.ts`. It sets `.ctl`
  (flex, 6px gap, centred, 13px) and `.ctl output` (min-width 4ch, tabular numbers, fg-2).

Per-package `controls.ts` files become thin adapters keeping their exported names and argument
orders (tuple ranges, `[T, label]` options, `onChange`-before-`value`, `Rgb` 0–1 colours,
handler wrapping through `stage.run`/`stage.action`).

About 25 package CSS files style the old shapes (`.X-bar label`, `label span`,
`.cd-bar .btn.cd-on`, `input[type=text]`). Checking that CSS against the new shape is part
of each package's migration, not a later pass. Rules that select the label's first `span` as
the value-bearing element are rewritten, and rules `controls.css` now covers are removed.

The 3-column panel rows (vstory, paper-shaders, tsl-textures) add an empty `<output>`
after non-slider controls, as they do today. These stay library-specific:

- builders: chart-js `log()`, the `eventLog`/`log`/`readout` setters, fuse-js, papaparse and
  wretch's `filePicker`, dexie's `numberField`;
- vstory and paper-shaders' `presets`/`buttons`/`colourList`;
- mermaid's spec-driven `buildControls`, whose range/select/check/color cases call the core;
- babylon-js and playcanvas's `createPanel` and motion's `panel`, whose builders call the core;
- gsap's `btn`/`check`/`slider`, which also call the core.

A file left with nothing package-specific is reduced to re-exports, never deleted, because
examples import it.

## Scaffold and docs

- `scripts/new-package.ts` writes a starter `shared/stage.ts` that composes
  `createLifecycle` and the control builders, with the `own`/`onDispose` naming rule in its
  comments. It also writes a `shared/traps.md` stub.
- `docs/pattern.md`: the shared-stage paragraph points at the core and states its
  semantics. `docs/package-rules.md` entries that describe a package's `wait`/`STOPPED`
  behaviour are updated.

## Error handling

All errors from timers, frames, scripts and cleanups go to one `onError` per stage. Packages
with a caption (`say(text, 'bad')`) pass a hook that logs and shows it, as their `cycle`
and `fail` helpers do today. No error escapes as an uncaught exception from a timer, so the
dev-server terminal flood that PlayCanvas's rule warns about cannot come from the core.

## Testing

- `src/stage/lifecycle.test.ts` (`// @vitest-environment happy-dom` pragma, as the vega
  tests use; fake timers) covers each behaviour above:
  - registration refused after dispose and the fire-time guard;
  - error routing;
  - `wait` rejecting both pending and late;
  - LIFO and run-if-late `onDispose`;
  - idempotent `dispose`, parent abort and an already-aborted parent;
  - a `frame` throw stopping its loop;
  - `play` swallowing `STOPPED`.
- `src/ui/controls.test.ts` covers:
  - the DOM shape of each builder;
  - default format decimals;
  - `select` with non-string values;
  - `set()` not firing handlers;
  - `signal` removing listeners;
  - `ownerDocument` use.
- Per package, `pnpm check:pkg <pkg>` (types, integrity, package tests).
- **Behaviour regression per migrated package**: `/dev/cards.html?pkg=<pkg>` in caxi, before
  and after, on the same card window (`&limit=24&keep=4`, plus every card whose example
  uses `wait`, `cycle`, `play` or `repeat`). The OK, EMPTY, THROW and CLEANUP-THROW counts
  must not get worse, and the console must show no new unhandled rejection. Cards never
  render controls, so one full view per control family is checked by screenshot.
- The whole-repo `pnpm check` runs once at the end, and CI runs it on every land.

## Rollout

Land in batches so a gallery session running meanwhile meets a small diff:

1. The core with tests, the scaffold, and docs. Then family A1, the reference shape.
2. Then the remaining families, in batches.

Each batch is one commit per package, then a deploy.

- Per-package checks pass explicit names (`pnpm check:pkg <pkg>`). With no names, the scope
  comes from the diff, and a `src/` change in the diff pulls in the whole-repo tsc on the
  shared heavy lock.
- The whole-repo check runs once per batch, before its deploy. A gallery that lands mid-way on the
old pattern is migrated in a later batch; after the last batch, `rg 'Symbol\(' packages/*/shared/stage.ts`
and a grep for local `setInterval` sets find any stragglers.
