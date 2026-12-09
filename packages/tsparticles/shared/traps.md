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
- **Docs older than 4.6.** `markdown/Plugins.md` shows `tsParticles.addShape(name, (ctx, particle,
  radius) => …)`; 4.6 has `pluginManager.addShape(['name'], () => Promise.resolve({ draw(data) }))`
  inside `pluginManager.register(...)` (the published shape packages' own `index.js` do this).
  Number.md's `limit: 200` and `density.area` are `limit: { mode, value }` and
  `density: { width, height }` in the types. Trust `node_modules/@tsparticles/*/types`.
- **Polygon mask**: the option key is `polygon`; inline SVG goes in `data: { path, size }`.
  `type: 'inline'` with `move.radius` keeps particles near their spot only when
  `particles.move.outModes` is `'bounce'` (the check lives in the plugin's bounce hook).
- **Absorber `orbits: true`** sets each captured particle's position on a circle at its spawn
  distance (velocity 0), clamped to the canvas: particles that start far away pin to the edges.
  Spawn them near the absorber (a circle emitter around it), or leave `orbits` off for plain pull.
- **Emitter spray cone**: emitted particles spread over `particles.move.angle.value` degrees
  (90 by default) around the emitter `direction`; narrow it for a stream.
- **The infection plugin keeps its state on `particle.infection`** (`stage`, `time`), untyped.
  With `cure: true` a small population can burn out; check and `refresh()` to reseed.
- **Trails are the root `trail` plugin** (`trail: { enable, length, fill: { color } }`); Move.md's
  `particles.move.trail` is not in 4.6.
- **Path generator names are the registered ones**: `curlNoise`, `fractalNoise`, `perlinNoise`,
  `simplexNoise`, and otherwise the long form (`branchesPathGenerator`, `brownianPathGenerator`,
  `curvesPathGenerator`, `gridPathGenerator`, `levyPathGenerator`, `polygonPathGenerator`,
  `randomPathGenerator`, `spiralPathGenerator`, `svgPathGenerator`, `zigZagPathGenerator`).
- **Emitters**: spawn colour is `emitters.spawn.fill.color: { value, animation }` (not
  `spawnFillColor`); the `path` emitter shape takes `points` in percent of the emitter size.
- **Held-press click modes** (`drag`, `cannon`, `pop`) need `stage.ghost.drag(from, to, ms)`;
  `ghost.click` presses and releases at once. Particle positions are device pixels: divide by
  `container.retina.pixelRatio` before handing them to the ghost.
- **Modes that destroy particles** (remove, pop, destroy) empty a card: refill with
  `container.particles.push(n)` when the count drops.
- **canvasMask.element** is cloned by the options merge and yields no pixels, and `selector`
  throws "OffscreenCanvas transfer failed": use `image: { src: dataURL }`.
- **`effect.filter` options take plain numbers**; a `{ min, max }` range throws.
- **Shape `cog` options** (`holeRadius`, `innerRadius`) are percentages.
- **Cards page memory**: Chrome hits caxi's 1.2 GB cap at about 13 live tsParticles cards;
  check 12 at a time.
- **`duration` destroys the container** when it runs out; `refresh()` does nothing after that, so
  load a new container to repeat.
- **Plugin options on `container.options` are `unknown`**: cast them, or reload with
  `container.reset({ ...options, fullScreen: false })`.
- **Container API drift**: `exportImage`/`exportConfiguration` are `container.export('image' |
  'json')` (a Blob); `loadTheme` is added by the themes plugin at run time and needs a cast.
- **Presets assume a window-sized scene**: cards override counts, sizes and density (`big-circles`
  size, `bubbles` emitter delay, `links`/`triangles` number with density off). `confetti` and
  `confetti-parade` fire once at load, so cards `refresh()` them. The cannon preset fires on a drag.
- **More option drift**: `particles.repulse` reads `enabled`; twinkle uses `links` and
  `particles.fillColor`/`strokeColor`; easings are only read by `modes.attract.easing` and
  `modes.repulse.easing`; no `bounce-horizontal`/`bounce-vertical` out modes; no `move.attract`;
  `move.spin` turns around `spin.position`; `move.drift` is an acceleration.
- **`zIndex` rates are exponents** on `(1 - z / zLayers)`: large `sizeRate` makes particles vanish.
