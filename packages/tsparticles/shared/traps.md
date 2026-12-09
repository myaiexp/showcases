# tsParticles traps (@tsparticles/engine 4.6.0)

Read before building an example. Add to it when you hit a new one.

- **One engine per page, and registration closes on first load.** `tsParticles` is a
  page-wide singleton. `pluginManager.register`, `addShape`, `addPreset`, `addPalette`,
  `addEasing` and the bundles' first `confetti()`/`fireworks()` call throw TSP-1003 once the
  engine has initialised, which the first `tsParticles.load()` does. `createStage` awaits
  `shared/engine.ts`, which registers `@tsparticles/all`, every preset, the eight palettes and
  the four one-call bundles before any example loads. Never call a `load…` registration
  function in an example: one that registers its own shape, preset, palette, easing or plugin
  uses `shared/fresh-engine.ts` (its own engine in an iframe).
- **Always `element: stage.root` and `fullScreen: false`.** Without `element`, `load()` looks
  the id up in the document and, failing that, appends a canvas to `document.body`.
  `fullScreen.enable` defaults to `true`, which pins the canvas over the whole window.
- **Always `interactivity.detectsOn: 'canvas'`** (or `'parent'`) when an example has
  interactivity. The default is `'window'`: listeners on the document, so the reader's mouse
  anywhere on the gallery drives every card. The docs' table does not say which is default.
- **Own every container**: `stage.own(await tsParticles.load(...))`. `destroy()` stops the
  loop, removes the canvas and drops the container from `tsParticles.items`. `load()` with an
  id or element already loaded destroys the old container, so ids must be unique per mount.
- **The confetti/fireworks/ribbons/particles bundles default to fixed ids** (`"confetti"`,
  `"fireworks"`...) and a full-window canvas. Use their `.create(canvas, options)` with a canvas
  inside `stage.root` that has a unique `id`, and own what they return.
- **canvasMask**: `particles.number.value` is the total. The mask turns up to that many of its
  pixels into particles and random particles make up the rest, so keep it under the mask's
  pixel count. `pixels.offset` is a byte stride over RGBA data: anything but the default 4
  scrambles the image. Grow a mask with `scale` (it spreads pixel positions apart) instead.
- **Ghost pointer**: cards drive hover and click modes through `stage.ghost` (`move`, `click`,
  `leave`, `wander`). onClick modes fire on `pointerup` after a `pointermove` set the position.
- **Fireworks make noise and fetch.** The `fireworks` bundle defaults to `sounds: true` and the
  `fireworks` preset sets `sounds.enable: true`, both with MP3s from particles.js.org: pass
  `sounds: false` to `fireworks.create` and `sounds: { enable: false }` with the preset (the
  test checks). No other bundle or preset has URLs.
- **Plugin options are loosely typed.** `ISourceOptions` does not know `canvasMask`,
  `emitters` and the like in detail, so a typo there is silent and function-valued options
  need explicit parameter types (`(pixel: IRgba) => …`).
