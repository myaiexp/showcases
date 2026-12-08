# billboard.js traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to. All read from `src/` at 4.1.5.

- **Every chart type and optional API is a resolver you must call** (MODULE_IMPORTS.md):
  `type: bar()`, `types: { b: line() }`, `...grid()`, `...regions()`, `...flow()`,
  `...exportApi()`, `...category()`, `zoom: { enabled: zoom() }`, `subchart: { show: subchart() }`,
  `selection: { enabled: selection() }`. A resolver registers its module on the one
  `Chart`/`ChartInternal` prototype of the window, so an example that forgets one still works in
  the gallery after another card registered it, and breaks when it is the first opened.
  `grid()` also adds the `grid` option defaults (`Options.setOptions`), so without it the
  `grid` option is ignored. `test/billboard-js-offline.test.ts` checks this.
- **Call resolvers inside the `bbExample` body, never at module top level** (the docs' "Pattern
  B"). The gallery page imports every example module to read its default export, so top-level
  calls would run in the page even for a framed example.
- **`billboard.js/canvas` resolvers break SVG charts in the same window.** The canvas `bar()`,
  `line()`, `scatter()`… install no-op `initBar`/`initLine`/`initCircle` markers on the shared
  `ChartInternal.prototype`, and `extend()` never overwrites a key that is already there
  (`src/module/util/object.ts`). If a canvas card registers first, every later SVG bar or line
  chart on the page draws nothing. Canvas examples pass `{ frame: true }` to `bbExample`, which
  runs them in an iframe with their own copy of the library.
- **The theme stylesheets are global and partly unprefixed** (`.selection`, `.tick._active_ text`,
  `button.bb-legend-item`), which would restyle D3 brushes and axes in other galleries.
  `shared/theme.ts` injects them scoped to `[data-bb-theme='<name>']`; the stage sets that on its
  wrapper. Never import a `billboard.js/dist/*.css` file in an example; pass `{ theme: 'insight' }`.
- **The colour pattern comes from the theme CSS and is cached on `document.body`**
  (`.bb-color-pattern { background-image: url("#4a7fff;…") }`, read once into
  `document.body.__colorPattern__`). The first chart in a window fixes the default colours for
  every later chart, whatever its theme. Non-dark themes therefore run with `{ frame: true }`.
- **Without `bindto`, `bb.generate` appends a new div to `document.body`.** Always bind to
  `stage.root` or a `stage.pane()`.
- **Chart height comes from the bind element's computed px height** (`getParentHeight`), so
  `stage.root` and panes have px heights. An explicit `size: { height }` overrides it.
- **`flow()` does nothing while `document.hidden`** (`isTabVisible()`), and does nothing while a
  previous redraw is running, so its `done` callback is not called either. Drive repeated flows
  from `stage.every`, not by chaining `done`.
- **The sparkline plugin appends its tooltip to `document.body`** (`$init`) and its `$willDestroy`
  never removes it. Remove it in `stage.onDispose`.
- **`bb.defaults(options)` is module state**: every chart generated afterwards in the window
  merges it in. The offline test forbids it outside an iframe; a defaults example runs framed.
- **Treemap labels only draw with `data.labels` on.** `treemap.label.show` defaults to `true`, but the
  text layer is redrawn only when `hasDataLabel()` (`internals/redraw.ts`), so set `data.labels`
  (`true`, or `{ colors: '#fff' }` for contrast on the dark theme) and format through `treemap.label.format`.
- **There is no `chart.transform()` in v4.** Change a chart's type at runtime with
  `chart.load({ type: bar() })` or `load({ types: { … } })` (`Chart/api/load.ts`); with no data in the
  call it keeps the data and animates the shapes.
- **Make every `stage.pane()` before the first `bb.generate`.** A pane gets its height from the flex
  layout at the moment a chart reads it, so a chart generated into the first pane before the second
  exists takes the whole height.
- **A custom plugin defines all five hooks** (`$beforeInit`, `$init`, `$afterInit`, `$redraw`,
  `$willDestroy`), or generate throws `v[phase] is not a function` (wiki `Plugin-Interface.md`).
- **The textoverlap plugin hides nothing at its default `area: 0`**: it moves labels, and hides only
  those whose Voronoi cell is smaller than `area`.
- **`boost.useCssRule` appends a `<style>` to `<head>`**; `destroy()` removes it.
- **Typings that disagree with the code (4.1.5):** `chart.select`/`unselect` take `string[]`,
  `chart.selected()` returns an array though typed `Data`, `axis.x.axes[].tick.format` is typed
  `(x: string)`, `color.tiles` returns `SVGPathElement[]`, and `chart.zoom.enable` is typed `boolean`.
- **`...bar()` and the other chart-type resolvers cannot be spread**, though MODULE_IMPORTS.md
  spreads them: they return the type string (`"bar"`). Use them as `type: bar()`; spread only the
  API resolvers (`...grid()`, `...flow()`, `...regions()`), which return `{}`.
- **Bubble `[y, z]` arrays widen the y domain with the z values** (the array branch in `data.ts` runs
  before the bubble branch). Use `{ y, z }` objects; the radius scales against the largest y, so keep
  z within the y range.
- **`data.filter` runs once, at generate time**: a later `chart.load` brings filtered series back.
- **`arc.rangeText` with `unit: '%'` draws NaN and long decimals on a gauge.** Absolute values work.
- **More typings gaps:** `line.step.tooltipMatch` and `polar.startingAngle` work but are missing from
  the types; the `data.filter` callback is typed with no argument, `bubble.maxR`'s argument as `{}`,
  and polar/radar `level.text.format`'s argument as a string.
- **`grid()`, `zoom()`, `subchart()` and `selection()` break charts generated before their first call.**
  They add methods to the shared prototype at once but option defaults only to later charts
  (`Options.setOptions`), so an earlier chart's next redraw throws on `config.grid_x_lines.length`.
  `shared/setup.ts` (imported by the stage) registers every optional module before any chart.
- **`destroy()` leaves billboard.js's transitions running.** They are named at random and destroy
  interrupts only unnamed ones on the svg's first child, so a pie slice mid-expand throws
  "Cannot destructure property 'innerRadius' of '$$.state'" after unmount. The stage interrupts every
  transition under its DOM before destroying owned charts.
- **`tooltip.show({ data })` on a scatter chart needs `data.x`, not `data.index`.** Scatter counts as
  multiple-x, so the pointer position comes from `$$.xx(data)`, and without `x` it is NaN and the
  synthetic MouseEvent throws on a non-finite `clientX`.
