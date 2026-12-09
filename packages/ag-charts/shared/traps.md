# AG Charts traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to. All checked against `ag-charts-community` 14.3.0.

- **Community only.** The docs cover Community and Enterprise together. Pages and sections
  marked Enterprise in the docs nav (`docs-nav`: zoom, navigator, animation, context menu,
  crosshairs, annotations, error bars, background regions, colour scale, sync, financial,
  maps, gauges, heatmap, histogram, box plot, range, radar, radial, waterfall, sunburst,
  treemap, sankey, chord, funnel series, async data) and per-example blocks with
  `options={ "enterprise": true }` stay out. Without the Enterprise module an Enterprise
  option is ignored with a console warning, which `/dev/cards.html` lists in the card's
  `errors`: an example whose card logs one is using an Enterprise feature.
- **Modules are registered once, page-wide**, by `shared/setup.ts` (`AllCommunityModule`),
  which `shared/stage.ts` imports. Examples never call `ModuleRegistry.registerModules`;
  the module-registry examples pass `modules` to `AgCharts.create(options, { modules })`.
- **The chart sizes itself to its container.** `stage.options.container` is a box the stage
  sizes (full view 900×460 by default, `createStage(el, ctx, { height })` to change it).
  A card draws the chart at 466×333 and scales it by 0.6, so write options for the
  full-size chart. Without a sized container the chart falls back to its 300px minimum.
- **`theme: 'ag-default-dark'` comes from `stage.options`.** A theme example sets `theme`
  after the spread; a custom theme object should use a `-dark` `baseTheme` so it reads on
  the dark stage.
- **Animation is Enterprise**, so `update()`, `updateDelta()` and `applyTransaction()`
  redraw at once in Community. A card that should look alive changes data on a timer
  (`stage.every`) or every frame (`stage.frame`).
- **Cards take no pointer input.** Tooltips and hover highlighting in a card come from
  `shared/ghost.ts`, which dispatches mouse and pointer events on the chart's
  `.ag-charts-series-area` element; AG Charts reads clientX/clientY from them, and the
  card's CSS scale is handled. Positions are fractions of the series area, so (0.5, 0.5) is over the data.
- **`update()` takes the full options**, not a partial (api-create-update): spread
  `...stage.options` into it too, or the chart drops back to the light default theme.
  `updateDelta()` takes a partial.
- **`inside-*` label placements are deprecated on line cross lines** (the docs' snippet uses
  `inside-top-left` on a range): on a `type: 'line'` cross line they log "Placement
  `inside-top-right` is deprecated … Use `top-right` instead". The dev server's terminal
  prints every console warning from the page (`[console.warn] AG Charts - …`): read it.
- **The tooltip escapes the card's scale.** It is drawn full size over the scaled chart, so a
  card's tooltip reads at normal size. Keep card tooltips short.
- **The offline test reads `...stage.options` inside the `AgCharts.create({ … })` call**, so
  `AgCharts.create(build())` fails it, and so does a full `update(build())`. Write
  `create({ ...stage.options, ...build() })`.
- **`ordinal-time` axes are Enterprise** (`OrdinalTimeAxisModule`), though `axes-types` and
  `axes-time` document them without an Enterprise mark: the card logs "required modules are
  not registered".
- **A bubble series on a `type: 'time'` x axis draws nothing and logs nothing** (Date x
  values). A number axis of decimal years works.
- **`applyTransaction` leaves the caller's data array alone.** Keep your own array in step
  (splice it as you add and remove) when later transactions need object references.
- **`'left-top'` is a documented cross-line label placement** that works at runtime but is
  missing from the `AgCrossLineLabelPosition` type; cast it.
- **bigint y values reach formatters as floats** (31.000000000000007 in a tooltip) unless a
  `label.formatter` rounds them.
- **`stage.say` in a card covers the bottom axis labels.** Caption only the full view
  (`if (!stage.preview) stage.say(…)`).
- **`/dev/cards.html` with more than about 10 AG Charts cards can pass caxi's 1.2 GB cap**:
  check 6 to 9 slugs at a time.
- **`highlight.bringToFront` is a series option** (`series[].highlight.bringToFront`); the
  docs show it under the chart-level `highlight`, whose type has no such key.
- **Legend items and captions are accessibility buttons in the DOM**
  (`.ag-charts-proxy-legend-toolbar button`, `.ag-charts-proxy-elem`). `.click()` on one
  fires `legendItemClick` / `captionClick` and toggles the series, so a card can drive them
  where `ghost` cannot reach.
- **`background.image` does nothing in Community** (the docs leave `image` out of the
  Background reference too), so there is no background-image example.
- **A `\n` in a title is not a line break**: the title is truncated with an ellipsis.
  Axis labels do break on `\n`.
- **Mixed series types need a typed options value.** An inline array of several series
  types does not type-check against `AgCharts.create`; build options in a function typed
  `AgCartesianChartOptions` (or `AgPolarChartOptions`). `updateDelta` on an inferred instance
  rejects `legend` and `background`: annotate `const chart: AgChartInstance`.
- **`ag-charts-locale` is not importable from the gallery** (it is only a nested dependency
  under `node_modules/.pnpm`). Localisation examples use `AG_CHARTS_LOCALE_EN_US` from
  `ag-charts-community` and dictionaries written in the example.
- **The data-configuration snippet's time column logs a warning**: it mixes
  `'2023-02-01'` with `'2023-02-01T14:30:00Z'`, and 14.3.0 warns that a column holding
  timezone-explicit and timezone-implicit strings is ambiguous. Keep one kind per column.
- **`/dev/cards.html` records `console.error` only**, and AG Charts reports misuse with
  `console.warn` ("is not used by any series", "Max iterations reached", Enterprise
  modules). Read the dev server's terminal, which prints the page's warnings, after a sweep.
