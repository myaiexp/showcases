# G2 traps (@antv/g2 5.4.8)

Found while building this gallery. Add to it when you hit a new one.

## Setup, theme and size

- Every chart is `stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }))`.
  `own()` destroys it on unmount and refits it when the full view resizes: `autoFit` alone only
  listens to window resize.
- The theme goes in the constructor, the way the docs' `new Chart({ container, theme: 'classic' })`
  does. A `theme` in `chart.options()` on a composite mark (sankey) is not seen by the parts it
  expands into, so its nodes draw in the light palette.
- Children of a `timingKeyframe` each need their own `theme: 'classicDark'`: neither the
  constructor theme nor one on the keyframe node reaches them, and axis text comes out near-black.
- classicDark leaves the view background transparent, so the stage's `--bg-surface` shows through.

## Rendering and cards

- `chart.render()` resolves when the enter animation ends. A `timingKeyframe` with
  `iterationCount: 'infinite'` never ends, so `await chart.render()` hangs the mount: call
  `void chart.render()` and pass `{ replay: false }` to `mountChart` (the keyframe loops itself).
- A card whose example registers no `stage.every`/`stage.after` timer is torn down and set up
  again every 5.2 s, which replays G2's enter animation. Data loads are cached, so this is cheap.
- Cards cannot take pointer input. Drive interactions with the chart's own events, as the docs
  do: `chart.emit('tooltip:show', { data: { data: { genre: 'Sports' } } })`,
  `chart.emit('element:highlight', { data: { data: {...} } })`, `chart.emit('brush:highlight', …)`.
  Interactions with no event to emit (elementHoverScale, fisheye, chartIndex, poptip,
  sliderWheel, custom ones) answer `shared/ghost.ts`: real PointerEvents and WheelEvents
  dispatched on the chart canvas, which G reads like a mouse.
- `legend:highlight` and `legend:filter` act through the legend component: with `legend: false`
  the emit does nothing, so a card that drives them keeps a small legend.
- Heavy marks cost memory in every rebuild: a card with thousands of shapes (the wind vector
  field) thins its data, or several such cards push headless Chrome past its memory cap.

## Data

- The docs fetch from `gw.alipayobjects.com` and `assets.antv.antgroup.com`. Load the same file
  from `shared/data.ts` (`csv`, `tsv`, `json`) and pass the rows inline. Never `type: 'fetch'`
  with a remote URL; `test/g2-offline.test.ts` fails any URL in an example.
- unemployment2, us-10m and the like are CSV or JSON in `__tests__/data/` where the docs fetch
  JSON: check the file's real header before copying field names.

## Types and options that differ from the docs (5.4.8)

- The docs' spec form writes `label: {...}` on a mark; the types only know `labels: [{...}]`.
  `encode.title` (chartIndex page) is not in the encode types either.
- A theme registered with `register('theme.name', …)` cannot be named in `chart.options({ theme })`
  (the type is a union of built-in names): pass it to the `Chart` constructor.
- `interaction.fisheye` takes only wait/leading/trailing; the docs' `radius` and `distortion` do
  nothing. Set the strength on a fisheye coordinate transform
  (`coordinate: { transform: [{ type: 'fisheye', distortionX, distortionY }] }`); the
  interaction finds it and moves its focus to the pointer.
- brushXHighlight on an interval with a `time` x scale throws `scale.getBandWidth is not a
  function` at render: intervals need a band x. Brush points or lines over time instead.
- A class from `extend(Runtime, corelib())` is not assignable to `Chart`, so `stage.own()` does
  not take it: `stage.onCleanup(() => chart.destroy())`.
- A tooltip `render` may return an HTMLElement instead of an HTML string (`@antv/component`
  inserts it with replaceChildren), which keeps data text out of innerHTML.
- Pattern fills: `style.fill` may return `{ image, repetition }`, where image is a G element made
  with `chart.getContext().canvas.document` or an HTMLCanvasElement painted in code.
  `@antv/g-pattern` is not installed (it pins an older g-lite than G2 uses).
- `tooltip.title: false`, a `valueFormatter` inside `tooltip.title` and an array
  `scale.color.palette` are not in the types: use `range` for a colour list.

## Marks, layouts and data shapes

- A hierarchical or object dataset (flare.json, miserable.json) goes in as `data: { value: obj }`.
  A bare object throws "reading 'children'" in pack, or draws an empty sunburst. The `tree` mark's
  `layout.path` over a flat array drew one "undefined" node: pass nested `data.value`.
- Sunburst and the other plot marks need `extend(Runtime, { ...corelib(), ...plotlib() })`
  (`plotlib` from `@antv/g2-extension-plot`); see above for owning such a chart.
- `population-flow.json` contains a cycle, so the sankey layout throws "circular link".
  `heatmap.json` renders as one flat block. Several docs word lists are Chinese, and the VPS has
  no CJK fonts to check them with.
- `cars.csv` is not the docs' cars file: the one with Horsepower, Miles_per_Gallon and
  Weight_in_lbs is `cars2.csv`.
- In radial coordinates `axis: { x: false }` left the card blank: hide the labels with
  `axis: { x: { label: false } }`. The helix coordinate needs `dodgeX`, or series that share an x
  hide each other. A `rangeX` band layered with a line needs `scale.color.independent: true`, or
  it takes over the line's colour.
- The image mark's `encode.src` must be a function (`src: (d) => d.img`): the offline test reads
  any quoted string after `src:` as a URL.

## 3D and plugins

- No 3D section: with `@antv/g2-extension-3d` on `@antv/g-webgl` under SwiftShader (the VPS),
  axes drew but interval3D cubes came out as one huge clipped prism and point3D points did not
  show, at any size (2026-11-28). The chapter needs `depth` and a camera aspect matching the chart
  size (the docs hardcode 1280/960); verify on a real GPU before adding it.
- The a11y plugin with `enableExtractingText` froze the page on ~80 bars: keep its data small.
