# Mosaic vgplot traps (@uwdata/vgplot 0.35.0, DuckDB-WASM 1.33.1-dev114)

Read before building an example. Add to it when you find a new one.

## The stage and the coordinator

- Every example is `const stage = await createStage(el, ctx)`, `const { vg } = stage`, then the
  docs' calls on `vg`, then `return stage.dispose`. `vg` is `createAPIContext({ coordinator })`
  on a coordinator and DuckDB connection of the mount's own (api/vgplot/context.md).
- **Call vgplot as `vg.plot(...)`, never destructured.** `plot`, `menu`, `slider`, `search`,
  `table`, `name` and the legends read the context from `this`; `const { plot } = vg` loses it
  and the calls reach the global `coordinator()`. That one is guarded: its connector throws
  "a call reached the global coordinator". Marks, attributes and interactors are plain
  functions, but keep one style. `test/mosaic-vgplot-offline.test.ts` fails a destructured `vg`.
- Never `new vg.Coordinator`, `vg.wasmConnector()` or `restConnector()` in an example: without a
  DuckDB instance, `wasmConnector` downloads one from jsDelivr.
- `vg.Selection`, `vg.Param` and the SQL helpers are page-wide classes and functions, which is
  fine: a selection belongs to whichever clients use it.
- mosaic-inputs' `Table` prefetches its next batch through the *global* `coordinator().prefetch`;
  the stage turns that into a no-op (it only warms a cache). `rasterTile` queries the global
  coordinator too: don't use it.

## Data

- `vg.loadParquet('athletes', 'data/athletes.parquet')` works as in the docs, for the files in
  `docs/repo/data/` (the docs' own datasets). DuckDB-WASM's Parquet reader is an extension it
  downloads, so the stage serves `read_parquet('data/…')` itself: hyparquet decodes the bundled
  file once per page into a table, and the connector swaps the call for that table.
- Loaded tables are TEMP tables, one set per mount (temp tables live per connection), so two cards
  can both load "athletes". Don't pass `temp: false`: that table would be page-wide.
- No JSON or spatial reader either (`loadJSON`, `loadSpatial`, `loadExtension` are extensions):
  load `data/countries-110m.json` or `data/us-counties-10m.json` with `dataJSON()` from
  `shared/data.ts` and pass GeoJSON features to `vg.geo(features, …)` directly.
- `vg.geo(features, …)` draws nothing on its own, although marks.md says objects passed directly
  are read as GeoJSON: vgplot splits the feature objects into columns (type, id, properties,
  geometry). Name the column: `vg.geo(land, { geometry: 'geometry', … })`.
- Any other SQL works: `vg.coordinator().exec(sql)` with `CREATE TEMP TABLE … AS SELECT … FROM
  range(…)`, or `vg.loadObjects(name, rows)`, for generated data.
- DATE columns come back from queries as JS Dates; BIGINT columns as numbers.

## SQL and clients (docs claims that are wrong for 0.35.0)

- String arguments to operators are column names: `eq('sex', 'female')` looks for a column
  "female". Wrap values: `eq('sex', literal('female'))`.
- `createTable` defaults to `temp: false` (a page-wide table), unlike `loadParquet`/`loadObjects`:
  pass `temp: true, replace: true`. `createSchema` is page-wide too and stays out.
- Aggregate and window nodes have no `.rows()`/`.range()`: use `.frame(frameRows([a, b]))`, which
  also takes a Param.
- `vg` lacks many SQL helpers (`desc`, `cond`, `isIn`, `listContains`, `dateBin`, `epoch_ms`,
  `frameRows`, `cte`, `columns`, …): import them from `@uwdata/mosaic-sql`.
- `MosaicClient` has no `fields()`/`fieldInfo()` hooks; override `prepare()` instead. Import it
  (and `makeClient`) from `@uwdata/mosaic-core`: the offline test allows classes from there, not
  `coordinator` or connectors.
- `coordinator.cancel()` only drops requests still queued: consolidation batches same-tick queries
  first, so a demo needs `coordinator.manager.consolidate(false)`.
- parseSpec's `ast.params` and `ast.data` are plain objects, not arrays of pairs.
- `vg.table({ as })` selects a row on pointerover, not on click.
- Years cast to strings look numeric to Plot, which then warns: set `vg.colorScale('ordinal')`.
- Don't draw the full 231k flights as dots: the SVG alone ran Chrome out of memory. Bin them.

- `highlight` takes its dimming styles as extra keys (`vg.highlight({ by, fillOpacity: 0.12 })`),
  not the `channels` object interactors.md describes.
- `vg.vectorX` is broken in 0.35.0 (the source calls `mark('vectoX')`): use `vg.vector`/`vg.spike`.
- A Param `binWidth` on hexbin draws nothing: the mark computes `r = binWidth / 2` once at
  construction. Give `r` a Param of its own and update it with binWidth (`density-hexbin`).
- Params work as mark options for densityY (`bins`, `bandwidth`, `normalize`, `stack`), the 2D
  density marks (`bandwidth`, `interpolate`, `pixelSize`, `pad`, `width`, `height`), contour
  `thresholds`, denseLine `normalize`, errorbar/regressionY `ci` and `vg.bin` `steps`.
- An SVG data URL holding `xmlns="http://…"` fails the offline test: paint a canvas and use
  `toDataURL()` for image marks.

## Plots

- Plot width defaults to 640: always pass `vg.width(stage.width)` (and `vg.height(...)`).
  In a vconcat of several plots, split `stage.height` between them in a card.
- Plot's own `--plot-background: white` is overridden to the page colour in stage.css; text and
  axes are currentColor.
- The d3 brush draws a #777 slab; stage.css recolours that default to the accent, so a brush
  given its own `brush` style keeps it.
- A legend inside a plot sits beside the svg in a flex row: wide plots overflow in the full view.
  For a wide plot use `vg.name('p')` and a standalone `vg.colorLegend({ for: 'p' })` in a vconcat.

## Cards

- A card has no pointer: drive interactors with `stage.ghost` inside `stage.repeat(async () => …)`.
  `await stage.ghost.drawn(plot)` first: vgplot renders after its queries return.
  - `ghost.brush(plot, [a, b])` / `ghost.sweep(plot, from, to, ms)`: intervalX/Y (fractions of the
    frame), `[[x0, y0], [x1, y1]]` for intervalXY and region. `which` picks the n-th brush.
  - `ghost.hover(plot, fx, fy)` / `ghost.glide(...)`: nearestX/Y and Plot tips; `ghost.leave()`.
  - `ghost.tap(el)`: toggle clicks on `ghost.items(plot, markIndex)[i]` or a legend swatch.
  - `ghost.wheel(plot, fx, fy, deltaY)`: panZoom.
  - `ghost.pick(input, indexOrLabel)`: a vg.menu/slider/search field, firing 'input'.
- Or update a Param directly on a timer (`stage.every(ms, () => param.update(v))`): params are
  the docs' own way to change a view from code.
- A card scales a whole dashboard down to 200px; keep card layouts to one or two plots. Plot
  legends sit beside the svg and are hidden in cards (stage.css).
- A Param change re-runs the mark's query and redraws it. Thousands of marks redrawn every
  frame ran caxi's Chrome out of memory: step such cards every 500 ms or more.
- In `pnpm dev` the cards page alone takes ~900 MB in caxi's Chrome (cap 1.2 GB): check two or
  three Mosaic cards per page.
