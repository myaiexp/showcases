# D3 traps (d3 7.9.2)

Found while building this gallery. Add to it when you hit a new one.

## Stage, size and teardown

- Every example is `createStage(el, ctx, async (stage) => { … }, { height })` and draws at
  `stage.width` × `stage.height` (the box width; 200 tall in a card). Write the SVG the docs' way,
  `d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height])`,
  then `stage.root.append(svg.node()!)`. For canvas, `stage.canvas()` returns a pixel-ratio-scaled
  `{ canvas, context }` already appended.
- Axes draw in `currentColor`; the stage sets `color` to the page's mid grey, so axes need no styling.
  Fills and strokes of marks are the example's own: pick colours that read on the dark surface.
- `stage.own(x)` stops a `d3.timer`, `d3.interval` or `d3.forceSimulation` on unmount. Teardown also
  interrupts every transition under the root, named ones included, so a transition loop chained with
  `.on('end', repeat)` stops with it. `d3.timeout` returns a timer too: own it.
- A card that registers no `stage.every`/`stage.after` and owns nothing is torn down and set up again
  every 6 s, which replays its entering transitions. A static drawing with no entering transition looks
  dead in a card: give it a transition, a timer, or a cycle through states with `stage.every`.
- Listeners on `window` or `document` are page-wide: remove them in `stage.onCleanup`.

## Cards and the ghost pointer

- Cards take no pointer input. Prefer the behaviours' own programmatic API, as the docs describe:
  `svg.transition().call(zoom.transform, t)`, `brush.move`, `simulation.alpha(1).restart()`.
- For what only answers the pointer (d3-drag, a `pointermove` listener, hover), `stage.ghost()` fires
  the events. Coordinates are the target's own (what `d3.pointer(event, target)` reports).
  `ghost.drag(target, points, ms)` presses on the target and moves on the window, like a real drag; it
  runs one at a time per page, because d3-drag, d3-zoom and d3-brush follow `mousemove` on `window`.
  Its points stay in the target's coordinates as they were at the press, so dragging an element
  that moves with the drag works.
- d3-brush decides what a press does from `event.target.__data__.type`: drag the `.overlay` rect to
  start a new selection, or the `.selection` rect to move one. Pass that rect as the ghost's target,
  not the brush's `<g>`.
- Synthetic mouse events need `view: window` (ghost.ts sets it): d3-drag reads `event.view`.

## Transitions

- `selection.transition(t)` finds `t` by walking up from each element to an ancestor that holds it,
  and throws "transition 1 not found" otherwise. Append the SVG to `stage.root` before the first
  step, and make `t` with `d3.transition()` (on the document element, so every element in the page
  is below it). `@types/d3` also only accepts a `Transition<BaseType, …>` there: `svg.transition()`
  fails to type-check, `d3.transition()` passes.
- Zoom and brush behaviours are typed by datum: on `d3.create('svg')` (datum `undefined`) write
  `d3.zoom<SVGSVGElement, undefined>()` / `d3.brushX<undefined>()`, or `svg.call(zoom)` fails to type-check.

## Types that disagree with the docs

- `d3.geoProjectionMutator(factory)` returns `mutate(...args)`, but `@types/d3-geo` types `mutate`
  with no parameters: cast it (`as (t: number) => d3.GeoProjection`).
- `delaunay.points` is typed `ArrayLike<number>` (read-only), but the docs' `update()` reads the
  points back after you modify them in place: cast it to `Float64Array` to write.
- Of the raw projections, `geoAzimuthalEqualAreaRaw` is exported and typed but not named in the
  docs; the docs name the equidistant, gnomonic, orthographic and stereographic raws, the
  cylindrical ones and the conic factories (`geoConicEqualAreaRaw(φ0, φ1)`, in radians).

## Data

- No network anywhere (`test/d3-offline.test.ts`). The docs load data from Observable and CDNs; here
  it comes from `shared/data.ts` (`riaa()`, `volcano()`, `world()`, `walk()`), `shared/api.ts`
  (`apiTree()`, `apiOutline()`: the docs' own API index as a hierarchy), or is generated in the
  example with seeded d3-random (`d3.randomNormal.source(d3.randomLcg(seed))`).
- d3-fetch examples read URLs made in the page (`URL.createObjectURL(new Blob([...]))`, data: URLs)
  and revoke object URLs on cleanup.

## Citations

- `test/d3-citations.test.ts` checks that each identifier-like tag's last segment appears in the cited
  docs files: tag with the docs' names (`geoOrthographic`, `arc.cornerRadius`, `selection.join`).

## Parsing dates

- `timeParse`/`utcParse` return null only when the string does not match the pattern. Matched fields
  out of range roll over through `Date` (`utcParse('%Y-%m-%d')('2023-02-29')` is 1 March 2023), and
  `%Y` accepts fewer than four digits ("24" is the year 24). Validate ranges yourself.

## API details the docs leave implicit

- `transition.transition()` takes no name: a chained transition inherits its parent's name.
- `dispatch.call(type, that, …args)` wants an object for `that`: pass `{}`, not `null`.
- `d3.shuffle` takes no random source; for a seeded shuffle use `d3.shuffler(random)`.
- A `scaleLinear` tag needs `d3-scale/linear.md` in `meta.docs` when the other cited pages do not
  mention it (`test/d3-citations.test.ts`).
- `contours.thresholds(fn)` calls `fn` with the values only: `thresholdScott` and
  `thresholdFreedmanDiaconis` also need min and max, so wrap them or they give zero levels.
- `node.copy()` keeps no summed values: call `.sum()` again on the copy.
- `d3.stratify().path()` gives the folder nodes it imputes `data: null`, and its root is the
  deepest common ancestor of the paths, not "/".

## Geography

- Polygon rings must wind clockwise (in lon/lat as d3-geo reads them). A counter-clockwise ring
  is the rest of the sphere: it fills everything and breaks `fitExtent` and clipping.
- A `geoTransform` has no sphere: `path({type: 'Sphere'})` throws through one. Draw
  `d3.geoGraticule().outline()` instead.

## More types that disagree with the docs

- `d3.interpolateZoom.rho` is missing from `@types/d3-interpolate`: cast to reach it.
- Quadtree leaf nodes' `data` and `next` are reachable only through a cast.
- `d3.scaleSequentialQuantile<string>(interpolator).domain(data)` is the form that type-checks.
- One shared `Transition` passed to `.transition(t)` on selections of different element types fails
  to type-check: give each selection its own `.transition().duration(…)`, or make `t` with
  `d3.transition()` as above.

## Showcases (fill mode)

- Showcases call `createStage(el, ctx, setup, { fill: true })`: the root fills the mount element
  (absolute, inset 0), `stage.width`/`stage.height` follow its resizes, `bar` is null and there is
  no card replay. Lay out from the current size in one function and register it with
  `stage.onResize(fn)`. Canvases from `stage.canvas()` are resized (and so cleared) before the
  `onResize` functions run: redraw in them.
- The faces in `shared/fonts.ts` exist only once `loadFonts()` has run: call `void loadFonts()` in
  setup before styling text with `SANS`/`SERIF`, and await it before measuring text.
- d3-drag and d3-zoom handle touch themselves, but the browser still scrolls or zooms the page
  over the element unless it has `touch-action: none`. Phones have no hover: a hover readout
  also answers a tap.
- In a d3-drag handler use `event.x`/`event.y` (with `.container(node)` for the frame you want, and a
  `.subject(...)` at the mark's position so it doesn't jump on the first move). Never
  `d3.pointer(event.sourceEvent, …)`: on touch the source is a TouchEvent with no clientX, so every touch drag
  throws a non-finite SVGPoint error.
- `forceX`/`forceY`/`forceRadial` evaluate their accessor when it is set and at initialize. When the targets
  come from a layout computed later (or on resize), set the accessor again afterwards, or every node keeps
  the stale target.
- The repo has `noUncheckedIndexedAccess` on: indexed reads are `T | undefined`.
- Lora's tabular figures widen its space glyph: a Lora headline inside a root with
  `font-variant-numeric: tabular-nums` renders with gaping word spaces. Reset it to `normal` wherever
  `font-family` sets Lora (the `font:` shorthand resets it already).
- An async setup can resume after unmount (the card scrolled away during `await world()`). `stage.own` stops
  and `stage.onCleanup` runs at once what is registered after disposal, and `every`/`after` are no-ops then;
  still return early on `!stage.alive` after an await, before building anything expensive.
- `stage.root` is a child of the `[data-example]` element the piece's CSS nests under, so state set on the
  root (`data-mode`, `data-preview`, a class) is matched by `& [data-mode=…]` or `& .d3-stage-fill.wide`,
  never by `&[data-mode=…]`, which tests the example element itself and silently never matches.
