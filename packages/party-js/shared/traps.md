# party.js traps (party-js 3.0.0)

Read before building an example. Add to it when you hit a new one.

- **Always pass `canvas: stage.canvas`.** Without it, `confetti()`, `sparkles()` and
  `createEffect()` draw on one page-wide fullscreen canvas shown as a top-layer popover, above
  the whole gallery. `test/party-js-offline.test.ts` fails any effect call without `canvas`.
- **Always `stage.own(effect)`.** A provided canvas keeps its requestAnimationFrame loop and
  ResizeObserver until its last effect ends, and an endless schedule (`loops: Infinity`) never
  ends. `own()` stops every effect when the example unmounts. A factory that wraps
  `createEffect()` (`function fountain(...) { return createEffect(...) }`) is fine: own the
  factory's result. The test wants each effect call to be `stage.own(…)`'d or `return`ed.
- **Coordinates.** With a canvas, a custom effect's `origin` is in canvas px (+y down), and
  particle positions and velocities are in particle space relative to it (+y **up**). A target
  given as a point is in **page** coordinates: `confetti({ x: event.pageX, y: event.pageY },
  { canvas })` converts it, and `measureTarget(target, stage.canvas)` returns canvas px. Never
  call `measureTarget(x)` without the canvas (the test checks).
- **Measure after layout.** `measureTarget()` and the built-in effects read
  `getBoundingClientRect()` once. In `mount()` the stage is in the DOM, but fire from
  `stage.demo()`/a timer or a click, not synchronously before elements are appended.
- **Image shapes load URLs.** `{ type: 'image', image: '/logo.png' }` fetches. Use the canvases
  in `shared/images.ts` (any `CanvasImageSource` works) or a `data:` URL; the test fails other
  strings.
- **Reduced motion skips everything by default.** `setDefaultReducedMotion()` is page-wide:
  only the reduced-motion example may call it, and it must restore `'skip'` in the same tick.
  The stage prints a notice when the system asks for reduced motion.
- **Speed scales with distance, not the pane.** Confetti's default `startVelocity` is
  800–1500 px/s with a drag rate of ~5/s, so it flies ~250 px: from the bottom of a 200 px
  card it leaves through the top and falls back in. That is fine; for custom effects scale
  speeds by `stage.height / <full height>` when a shell must fit the card.
- **Named colours throw.** Only hex, `rgb()`, `hsl()`, `oklab()`, `oklch()` parse; `'red'`
  throws a `PartyJSError` when the effect is created.
- **Samplers vs live values.** A sampler `(ctx) => value` runs per particle; a live value
  `() => value` (origin, `schedule.rate`, `light`) runs every frame/step. A `count` sampler gets
  no `ctx.batch`.
- **Text and emoji shapes** use the canvas font; emoji fonts may be missing on Linux, so keep
  emoji examples readable with a plain-text fallback in mind.
- **Behaviors run 120 times a second per particle.** Never touch the DOM inside one.
- **A text shape's `font` is a CSS font family only** (`'Georgia, serif'`): the library writes
  `"100px " + font` into `ctx.font`, so a weight or size in it makes the font string invalid.
- **`stage.demo(ms, fn)` runs `fn` every `ms` in cards**: never pass 0.
