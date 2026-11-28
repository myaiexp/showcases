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
- d3-brush decides what a press does from `event.target.__data__.type`: drag the `.overlay` rect to
  start a new selection, or the `.selection` rect to move one. Pass that rect as the ghost's target,
  not the brush's `<g>`.
- Synthetic mouse events need `view: window` (ghost.ts sets it): d3-drag reads `event.view`.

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
