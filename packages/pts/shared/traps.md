# pts traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.

- **`quickStart` and `namespace` are not npm exports** (1.0.3). They live in the script bundle
  (`src/_script.ts`, `dist/pts.js`) and write every class, `space` and `form` onto `globalThis`, so the
  gallery never uses them: build the space with `new CanvasSpace(stage.pane())` and `space.getForm()`,
  which is the guide's own long form. `test/pts-offline.test.ts` fails either name.
- **`Num.seed` is page-wide** (1.0.3). It reseeds the one `Num.random` every card shares (and
  `Create.noisePts`, `Create.sampling`, `distributeRandom` draw from it). Seed right before the call that
  must repeat, in the same synchronous block; never rely on the sequence surviving an `await` or a frame.
  For a sequence nothing else can disturb, use `seeded` from `@/random.ts`.
- **The space is not ready in the constructor** (1.0.3). A div container gets its canvas through a
  MutationObserver, so `space.size`, `space.center` and `innerBound` are zero until the `start(bound)`
  callback runs. Build size-dependent data in `start`, not before `play()`. `space.pointer` starts at
  the centre once the space is ready.
- **`dispose()` is the cleanup** (1.0.3). It cancels the frame loop, disconnects the resize observer,
  unbinds mouse, touch and keyboard, removes the players and the canvas it created. `stage.own(space)`
  calls it; `stop()` alone leaves the listeners bound.
- **Synthetic pointer events drive a space** (1.0.3). bindMouse listens for `pointer*` events on the
  canvas and reads `clientX/Y` against its rect, so `shared/ghost.ts` dispatches real `PointerEvent`s and
  `space.pointer`, `action` and tracked UIs all respond. Drag needs the same `pointerId` from down to up.
  Actions are dropped while the space is not playing.
- **`start(bound)` and `space.bound` are in page coordinates** (1.0.3). A CanvasSpace's bound is its
  container's client rect, so its top-left is wherever the pane sits on the page. Drawing happens in
  local coordinates from (0, 0): generate points in `space.innerBound` (or `outerBound` only when you
  want the page offset). Points sampled in `bound` land mostly off-canvas. Its size can be off too
  (a card pane once read 1013 × 51; cause not traced),
  as can a player's `resize(size)` argument: read `space.width`, `space.height` and `space.size` instead.
- **A CanvasSpace clears itself every frame** (1.0.3). Trails need `space.refresh(false)`, then a translucent
  `form.fillOnly('rgba(...)').rect(space.innerBound)` each frame instead of a wipe, and one opaque fill in
  `start` (nothing paints the background after that). A resize empties the canvas.
- **`Group.map` and `Create.radialPts(...).map(...)` return `Pt[]`, not a Group** (1.0.3). `segments`,
  `scale`, `rotate2D` and the other Group methods are missing on the result, so wrap it with
  `Group.fromPtArray(...)` first (the Group guide says so for TypeScript, but it bites in practice).
- **Tempo callbacks must return `void | boolean`** (1.0.3). `progress((c, t) => (x = t))` fails type-checking
  because an assignment is a number; write `void (x = t)` or a block. Returning `true` removes the callback.
  A Tempo is a player: `space.add(tempo)` feeds it frame time, and its beat clock is the page's absolute
  time, so the first period of any `every(n)` starts part-way through (t does not begin at 0).
- **SVG limits are silent** (1.0.3). `Util.warnLevel` defaults to `"mute"`, so `clip()`, offscreen and the
  other unsupported calls on an SVGSpace do nothing and print nothing. The shapes drawn after a `clip()`
  simply come out unclipped.
- **`fillOnly` and `strokeOnly` each switch the other off** (1.0.3). `form.fillOnly(a).strokeOnly(b, 2)` draws only the stroke (the fill is reset to false). To get both, chain `form.fill(a).stroke(b, 2)`.
- **A `Flock`, `Body` or `Delaunay` is typed as a Group of `Pt`** (1.0.3). Elements are really `Boid`/`Particle`, but `b.velocity`, `b.heading`, `p.lock`, `p.addForce` do not type-check on `Pt`. Cast once (`flock as unknown as Boid[]`, `body as unknown as Particle[]`). `Create.delaunay` and `Create.sampling` give plain `Pt` elements, which is correct.
- **`Noise.noise2D()` is raw Perlin, about -1..1** (1.0.3), not 0..1: map it (`n * 0.5 + 0.5`) before using it as a size or a hue.
- **`Color.toMode(mode, true)` only converts through a direct converter** (1.0.3). `HSLtoRGB`, `RGBtoLAB`, `OKLCHtoRGB`... exist; `oklch` to `hsl` throws "Cannot convert color with OKLCHtoHSL". Go through rgb first (`c.toMode('rgb', true)`, then `rgb.clone().toMode('hsl', true)`).
- **`CanvasSpace` background `rgba()` does not give trails** (1.0.3). `clear()` wipes the canvas before filling a translucent bgcolor, so every frame starts clean; draw your own translucent rect over a transparent space only if you also skip `clear`.
- **Circle groups are `[centre, [radius, radius]]`** (1.0.3). `group.moveTo` / `moveBy` shifts the second Pt too and changes the radius, so move a dragged circle UI with `group[0].to(...)`.
- **`Sound.load` of a blob: URL works, and the Sound wraps an `<audio>` element** (1.0.3). Set `sound.source.loop = true` to loop; `Sound.dispose()` releases it, but revoke the object URL yourself. Create Sounds inside the click handler, never on mount, so no AudioContext exists before a gesture.
- **`Path.*` results are `Group[]`, `Path.divide`/`crop` are `Group[][]`** (1.0.3). Draw with `form.compound(rings)`; for a face of `divide`/`crop`, `compound(face)` takes the same ring list.

## Showcases

- **Fill mode** (`createStage(el, ctx, { fill: true })`). The root fills the mount element and follows its
  resizes; there is no caption, readout, hint or bar (`say`/`info` do nothing, the control factories return
  null), so a showcase appends its own HTML controls to `stage.root` (z-index 40 and up) in the full view
  only. Set spaces up with `resize: true` and lay out in the player's `start` and `resize` from
  `space.width`/`space.height`/`space.innerBound`. In the full view the root is focusable (focused on
  pointerdown) and has `touch-action: none`: put key listeners on `stage.root`, never `document`.
- **`form.ctx` is undefined until the space has made its canvas** (1.0.3). A painter that keeps `form.ctx` from
  mount time throws on its first frame: read it in `start`/`animate`, or create the painter in `start`.
- **`Img.blank(size, space)` sizes its canvas by the pixel ratio, but `img.getForm()` draws in canvas pixels**
  (1.0.3), so CSS-pixel drawing fills only a quarter of it on a phone. Scale `img.ctx` by
  `img.canvas.width / size[0]`, or pass a scale of 1. Check at a device pixel ratio of 2.
- **`Line.intersectLineWithRay2D` ignores the ray's direction** (1.0.3); it tests only the segment's bounding box.
  Drop hits behind the origin yourself. `Line.intersectRay2D` intersects two infinite lines.
- **`Create.sampling` wants a real `Bound`** (1.0.3): a plain `Group` of two corners throws "PoissonDisk bound must
  have a finite position and size"; use `Bound.fromGroup(...)`. `Delaunay.voronoi()` needs `delaunay()` first.
- **Costs to keep out of per-item loops** (1.0.3, measured in node): `Path.intersect` of two small convex polygons
  ~0.5 ms; Voronoi over 70 sites ~15–20 ms; a 2400-site Delaunay + Voronoi relaxation step ~40–60 ms CPU, so a big
  stipple relaxes over several frames and stops once settled.
- **A plain-density Lloyd relaxation under-darkens** (1.0.3, Voronoi + `Polygon.centroid` weighted by area × density):
  dot density settles near the square root of the density. Weight by density squared for a stipple.
- **`Group.reflect2D` takes a line and no anchor; `rotate2D` and `scale` anchor on the first point by default**
  (1.0.3): pass the anchor explicitly. `Num.seed` takes a string (a number throws).
- **Physics `World` forces are accelerations, cleared after each `update`** (1.0.3): wind needs `addForce` every
  frame. Setting `Particle.lock = false` zeroes its velocity, so read `changed` first and `hit` to fling.
- **`SVGSpace.refresh(false)` keeps the last non-empty frame** (1.0.3), so an `animate` that draws nothing costs
  nothing once a drawing is finished. `strokeOnly(c, w, join, cap)` takes the join before the cap.
- **The offline test reads any `.load(` call as a loader** — `document.fonts.load(...)` fails it; wait on
  `document.fonts.ready` instead.

