# dotLottie traps (@lottiefiles/dotlottie-web 0.83.2)

Found while building this gallery. Add to it when you hit a new one.

## Stage, WASM and teardown

- Every example is `const stage = createStage(el, ctx)`, then
  `const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, ... }))`, then the
  calls the example is about, then `return stage.dispose`. `test/dotlottie-offline.test.ts`
  fails any `new DotLottie…(` not passed straight to `own(`.
- `destroy()` before the WASM is ready does not stick: the constructor's pending init creates the
  core afterwards and loads the animation anyway. `stage.own()` destroys such a player again on
  its `ready` event. Cards mount and unmount fast, so never destroy a player any other way.
- The player fetches its WASM from jsDelivr, then unpkg, unless `setWasmUrl()` was called.
  `shared/setup.ts` (imported by the stage) sets it for `DotLottie` and `DotLottieWorker`; the
  WebGL and WebGPU builds have their own WASM and their own static `setWasmUrl`. Examples never
  call `setWasmUrl` / `setWorkerUrl`, never use `src` (it fetches), and never `fetch`.
- The canvas pixel size is taken from its CSS box times `renderConfig.devicePixelRatio`
  (default `1 + (window.devicePixelRatio - 1) * 0.75`) on load, `loadAnimation()` and `resize()`.
  The stage CSS-sizes the canvas before the player sees it. A canvas you add yourself must be in
  the DOM and sized before `new DotLottie`.
- `freezeOnOffscreen` defaults to true: a player whose canvas is off screen stops its frame loop
  (`freeze` event) and resumes when visible.

## Data

- Animations arrive as `data`: a Lottie JSON string or object, or a .lottie `ArrayBuffer`.
  `shared/assets.ts` gives `lottieJson(name)` and `dotLottieFile(name)` for the player repo's own
  fixtures (assets/README.md lists what each carries). `shared/zip.ts` `zipDotLottie(files)`
  builds a .lottie in the page from `manifest.json`, `a/<id>.json`, `t/<id>.json`, `s/<id>.json`.
- `shared/lottie.ts` writes Lottie JSON in code (layers, shapes, keyframes, slots). It only spells
  out the format; the player sees plain JSON. Examples about the format itself write raw JSON.
- A property becomes a slot with `"sid": "<id>"` on the property. The top-level
  `slots: { "<id>": { "p": <property> } }` gives its value (lottie-docs helpers.md § Slots).
- A gradient's slot id goes on the gradient object (`g: { p, k, sid }`), not on `g.k`;
  `shared/lottie.ts` `gradientFill(…, sid)` does this. A top-level `slots` entry overrides the
  value written on the property.
- `setSlots()` with the docs' plain values (`{ id: [1, 0, 0, 1] }`) or `{ a, k }` silently does
  nothing. It takes Lottie's slot form, `{ id: { p: { a: 0, k } } }` (a gradient:
  `{ p: { p: <stops>, k: { a: 0, k: [...] } } }`).
- `clearSlot()` drops the slot itself: it leaves `getSlotIds()` and its setters return false until
  `resetSlot()`/`resetSlots()`. The picture goes back to the file's value either way.
- `getSlotType()` calls a position slot `vector`.
- Text renders in a built-in fallback face until `DotLottie.registerFont(name, bytes)` registers
  a TrueType/OpenType file. It returns `false` for WOFF and WOFF2. `shared/fonts.ts`
  `registerFonts()` converts the repo's OFL fontsource WOFF files and registers Caveat, Kalam,
  Lora and Lora Italic, once per page.

## Layout, transforms and assets

- `setViewport(x, y, w, h)` is in canvas pixels: a viewport larger than the canvas zooms in, an
  offset one pans.
- `setTransform([a, b, c, d, e, f, g, h, i])` applies on top of the layout-fitted picture (the
  identity is the normal view) and rotates about the canvas origin: build `T(c)·R·S·T(-c)` in
  canvas pixels to turn about the centre.
- `renderConfig.quality` scales an internal surface; `canvas.width/height` stay as they were.
- An image asset written as `u: ''`, `p: 'name.png'`, `e: 0` loads from `i/name.png` inside the
  .lottie with no resolver. One that is not in the archive draws a grey placeholder unless
  `assetResolver` returns its bytes (synchronously: have them ready before `new DotLottie`).
- Broken data never throws: `loadError` fires with "Invalid dotLottie ArrayBuffer…", "Invalid
  Lottie JSON object…" or "Invalid Lottie JSON string…".
- With `loop: true` and `loopCount: 3` the events are `loop` (loopCount 1, 2, 3), then `complete`.
- The WebGL build has its own WASM: import `shared/webgl.ts` for its `setWasmUrl`. A
  `DotLottieWorker` renders off the main thread through a blob: worker; its methods return promises.
- Don't write the text `new DotLottie(` in a caption or code string: the offline test reads it as
  a player that skipped `own()`.

## Themes and the format

- A Gradient theme rule needs `[r, g, b, a]` stop colours; three numbers make `setThemeData`
  return false.
- A Text rule replaces the whole text document: fields left out fall back to defaults (black
  fill), not to the file's. `textCaps` / `ca` have no visible effect.
- A rule's `expression` rendered black. Expressions inside the Lottie JSON (`x` on a property)
  do run: `time`, `value`, `Math.*`, `wiggle`, `loopOut`.
- Manifest `animations[].initialTheme` is not applied; use the constructor's `themeId`.
- Not rendered by ThorVG here: merge paths (`mm`, every mode draws a plain union), text animators
  (`t.a`, the text disappears), the stroke layer effect (`ty: 22`, ignored).
- A precomp layer with a negative `st` disappears once its time passes the precomp's `op`.
- Headless (RenderSurface) only: after a slot or theme change on a paused player, `setFrame` to
  the same frame does not repaint.

## Docs claims that are wrong for 0.83.2

- `duration` is in **seconds**, not milliseconds.
- `markers()` returns `{ name, start, end }` (frames), not `{ name, time, duration }`.
- Not in 0.83.2 although the API reference lists them: `tween()`, `tweenToMarker()`,
  `getLayerBoundingBox()`, `segmentDuration`, `direction`, `DotLottie.transformThemeToLottieSlots`.
  Present but undocumented: `resetSegment()`, `setBezierPathSlot()`, `setImageSlot()`,
  `stateMachineSetSeed()`, `stateMachineResetInput()`, `setVolume()`.
- Playback mode `"bounce-reverse"` (playback-control page) is `"reverse-bounce"`.
- The `frame` and `loop` listeners get an event object: `({ currentFrame })`, `({ loopCount })`.

## State machines

- Load the machine inside the `load` listener (`stateMachineLoad(id)` or
  `stateMachineLoadData(json)`), then `stateMachineStart()`; both return `false` on failure.
- In a plain Lottie JSON (no manifest) a `PlaybackState`'s `animation` is `""`.
- Cards have no pointer input. `stage.ghost(dotLottie)` posts `stateMachinePost*Event(x, y)` and
  shows a dot; its positions are fractions of the **animation** under the default `contain` fit
  (`[0.5, 0.5]` is the animation's centre in any canvas). Layer-scoped interactions
  (`layerName`) hit-test the layer's bounding box, not its drawn shape: the empty middle of a
  ring counts, and overlapping layers both fire. A layer-scoped PointerExit posted at the same
  spot did not fire; use a canvas-wide PointerExit.
- Tweened transitions need `"type": "Tweened"` (the spec). The JS guide's `"Transition"` with
  `duration`/`easing` switches at once. During the tween the exit event comes first, entry after.
- `SetProgress` takes 0–100 (50 = half way), not 0–1.
- `stateMachineGetInputs()` returns a flat `[name, type, name, type, …]` list, including a
  built-in `@elapsedTime` Numeric.
- A GlobalState's `entryActions` never run; regular states' entry and exit actions do.
- A `final: true` state stops the machine (`Stopped`, a `stateMachineStop` event). Starting it
  again begins at `initial` but keeps the old input values; reload the data for a clean run.
- `$input` references in `compareTo`, `SetFrame` and `SetTheme` work, and changing the
  referenced input re-evaluates guards at once.
- `OpenUrl` opens a window: give every such machine `stateMachineSetConfig({ openUrlPolicy })`
  with a whitelist that blocks it, and use reserved `*.example` hosts (the only URLs the offline
  test accepts).
- Real pointer input in full views works without code: the player listens on the canvas.

## Cards

- Cards are 280×200 with no pointer; keep them alive with `autoplay` + `loop`, the ghost, or
  `stage.repeat(async () => …)`. Captions over the canvas: `controls.ts` `caption(stage)`.
