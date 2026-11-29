# Showcases

Per-package galleries of interactive JavaScript examples. Each package gets its own
gallery of many examples (hundreds for rich libraries), and every new example is built
**only from that package's official documentation**, vendored into the repo. Live at
https://myaiexp.github.io/showcases/.

Stack: vanilla TypeScript + Vite single-page app (hash routes), pnpm, vitest,
`https://mase.fi/base.css`. Libraries come from npm, pinned in `pnpm-lock.yaml`.

## Purity rule (read before building any example)

Sessions have `tfish` (web search and fetch) through Bash, so nothing mechanical
enforces this. You do:

- **`tfish` may fetch only the package's official documentation, and only into that
  package's vendored docs folder** `packages/<pkg>/docs/` (through `pnpm vendor-docs`).
- **Builders never search for or read other people's examples**: no blog posts,
  CodePens, GitHub repos, Stack Overflow, AI-generated galleries, or the official site's
  own standalone demo gallery. Read `packages/<pkg>/docs/` plus the package's own
  published code in `node_modules/<npm>/` (source, type definitions, README), nothing
  else. Any examples or demos shipped inside the package stay off limits.
- **The comparison phase is the only exception.** It may search the web for community
  examples, and it writes only `packages/<pkg>/comparisons/`. It never edits an example.
- Every pure example lists the docs files it was built from in `meta.ts` `docs`.

Details and the reasoning: [docs/pattern.md](docs/pattern.md) § Purity.

## Where things live

- `packages/<pkg>/`: one package. `package.ts` (metadata), `docs/` (vendored docs, see
  [docs/vendoring.md](docs/vendoring.md)), `examples/<slug>/` (one folder per example),
  `comparisons/` (see [docs/comparisons.md](docs/comparisons.md)).
- `src/`: the app shell (router, registry, views, preview host). Packages and examples
  are discovered by glob, so there's no list to update.
- The pattern for adding a package or an example, and the contracts, are in
  [docs/pattern.md](docs/pattern.md).
- Ranked list of packages to build next: [docs/package-showcase-list.md](docs/package-showcase-list.md).
  When a package's pure gallery ships, mark its entry `✅ built`.
- Design record: `docs/plans/2026-11-13-example-galleries-design.md`.

## Commands

- `pnpm dev`: dev server. It watches `packages/` one folder at a time (`scripts/dev/package-watcher.ts`)
  and never watches vendored docs, so restart it after `pnpm vendor-docs`.
- `pnpm check:pkg [<pkg>...]`: **what builders run.** It type-checks only those packages
  (about 0.5 GB at most) and runs their integrity checks and their `test/<pkg>-*.test.ts`
  files. With no args, it works out the scope from the branch's changes against master;
  a `src/` or `tsconfig.json` change brings in the whole-repo tsc. It never builds.
- `pnpm check`: the whole repo (tsc ~4 GB, vite build ~6 GB). Each heavy step queues on a
  lock shared by every worktree. Run it only after changing shared config. CI and
  deploy's type-check gate run the whole-repo check on every land. Details:
  [docs/pattern.md](docs/pattern.md) § Checking.
- `pnpm new-package <slug> <npm> <Category>`, then `pnpm new-example <pkg> <slug> "<Title>" "<Section>"`.
- `pnpm vendor-docs <pkg>`: (re)fetch a package's docs from its `docs/SOURCE.json`.
- `pnpm raylib-build [--host desktop] [<slug>...]`: compile raylib examples' C to WebAssembly (stale ones
  when no slugs). The VPS has no emsdk, so pass `--host desktop`. Commit each example's `build/`.
- `/dev/cards.html?pkg=<pkg>` in `pnpm dev`: mounts a page of cards with no frame-rate governor
  and reports OK/EMPTY/THROW per card ([docs/pattern.md](docs/pattern.md) § Adding an example).

## Deploy

`deploy` pushes `master` to Forgejo (`origin`) and GitHub (`github`). The
`.github/workflows/pages.yml` workflow then type-checks, tests, builds and publishes
GitHub Pages. No service on the VPS.

## Rules that bite

- Example CSS is global once loaded, so every `style.css` is one block nested under
  `[data-example='<pkg>/<slug>']`. The integrity test enforces this.
- `mount()` must return a cleanup that stops everything it started: loops, timers,
  tweens, audio, listeners. Gallery previews mount and unmount as the reader scrolls.
- A preview card (`ctx.preview`) has no pointer input and is 200px tall. It must look
  alive without input and must not send network requests or play sound.
- Docs with `redistribute: false` are gitignored. Run `pnpm vendor-docs <pkg>` in a
  fresh worktree before building that package's examples.
- Slugs (package and example dir names) are permanent once published: URLs and
  comparisons point at them.
- GSAP features that act on the whole window or the shared GSAP instance (ScrollSmoother,
  `normalizeScroll`, `gsap.matchMedia`, `defaults`/`config`, `exportRoot`) run in an iframe
  with its own GSAP via `packages/gsap/shared/frame.ts`, so they never take over the gallery.
- Perspective examples share one Web Worker engine (`packages/perspective/shared/setup.ts`),
  so a table left behind outlives its example. Delete views, then viewers, then tables; an
  example that builds derived tables through the viewer gets its own worker and terminates it.
- Mermaid: `test/mermaid-definitions.test.ts` runs `mermaid.parse()` on every definition an
  example renders (first state and every playground variant). It catches syntax, not layout.
  Live-config examples share `packages/mermaid/shared/controls.ts` (`liveDiagram`).
- `scripts/vite/three-addons.ts` resolves the bare `three` imported by three's addons to `three/webgpu`,
  so the Three.js gallery keeps one core, unless the addon file imports names `three/webgpu` lacks
  (WebGL-only addons such as `UnrealBloomPass`, `LineMaterial`). Spark (WebGL) imports the `Pass.js`
  addon and so gets `three/webgpu` too; it works because both builds share `three.core.js`.
- Spark examples must not fetch in cards: the only captured splat is the docs' `butterfly.spz`,
  loaded in full views, with `pushButterfly` as the card stand-in (`packages/spark/shared/`).
- Babylon.js loads Havok and Recast WASM once per page through
  `packages/babylon-js/shared/{havok,recast}.ts` (Vite's dep bundling moves Havok's .wasm).
  Babylon has page-wide registries (glTF extensions, loader plugins, `RegisterMaterialPlugin`,
  `TransformNode.BillboardUseParentOrientation`); an example that touches one undoes it on
  cleanup, or attaches per instance instead.
- PlayCanvas: build on `packages/playcanvas/shared/stage.ts`, which frees the WebGL context on
  dispose and stops the frame loop if `app.destroy()` throws. Destroy an example's own textures,
  meshes and targets before `stage.dispose()`, never after. Build every entity as `new pc.Entity(name, app)`
  (helpers: `appOf(parent)`): the default app is whichever card ticked last (`test/playcanvas-entity-app.test.ts`).
  Physics awaits `loadAmmo()` (sync-ammo, global `Ammo`). An error thrown every frame floods the dev server's terminal and stalls it.
- ECharts: read the trap list in `packages/echarts/shared/chart.ts` before building, and add
  to it. The option reference has one gallery section per series type (`Option: series.<type>`).
  Tags are option paths: `test/echarts-citations.test.ts` fails when a tag's name is not in the
  cited docs, usually a partial reached through `{{ use: }}` that `meta.docs` leaves out.
- VChart: read the trap list in `packages/vchart/shared/chart.ts` before building, and add to
  it. Never call `VChart.ThemeManager.setCurrentTheme` (it restyles every card); register
  themes, maps and functions under unique prefixed names (`showcase-…`, `vchart-…`), and leave them.
- Observable Plot: build on `packages/observable-plot/shared/plot.ts` (`mountPlot`, trap list) and
  load data with `shared/data.ts`, which bundles the docs' own `test/data` files as lazy text
  chunks, so cards never fetch. Each example writes its whole `Plot.plot` spec in its main.ts.
- Motion: read the trap list in `packages/motion/shared/ui.ts`. Clean up through `scopeMotion(el, …)`
  (effects and `frame` loops excepted). Card gestures go through `shared/pointer.ts`, one page-wide
  queue, because drag/press/pinch listen on window; `animateView` runs in `shared/view.ts`'s iframe.
- G6: build on `packages/g6/shared/graph.ts` (`mountGraph`, trap list); every example writes its
  whole `new Graph({...})` spec with `theme: 'dark'`. Data comes from `shared/data.ts` (the repo's
  test datasets, the files the docs fetch from their CDN); images from `shared/images.ts`.
- deck.gl: read the trap list in `packages/deck-gl/shared/stage.ts` and add to it. Render on
  `createStage`'s device (`new Deck({device: stage.device})`) and clean up with `stage.release(deck)`:
  `Deck.finalize()` never frees the WebGL context. MapLibre examples use `shared/base-maps.ts`
  instead. No network in cards or full views: tiles, terrain and glTF are generated in code.
  MVTLayer, tiled TerrainLayer, Tile3DLayer and WMSLayer read `https://tiles.example/...` from
  `shared/tile-server.ts` (bytes made in code) via `loadOptions: tileLoadOptions()`;
  `test/deck-gl-tile-offline.test.ts` fails a tiled layer without helper loadOptions, or any other URL.
- Chart.js: build on `packages/chart-js/shared/stage.ts` (`createStage`, trap list); `shared/setup.ts`
  registers everything and sets dark `Chart.defaults` once, so an example that changes defaults or
  registries restores them. Re-read `chart.options.scales.*` after `update()` (it re-merges them).
  Cards fake the pointer with `shared/hover.ts` or `config-data.ts` `ghostCursor()` (non-bubbling).
- Tone.js: build on `packages/tone-js/shared/stage.ts` (`toneStage`, trap list). One spec runs live
  in the full view and through a queued `Tone.Offline` render in cards, which stay silent and
  animate the rendered waveform; `shared/samples.ts` renders stand-in recordings, so nothing fetches.
- Pizzicato: build on `packages/pizzicato/shared/stage.ts` (`pzStage`, trap list). Cards render
  silently by pointing the page-wide `Pizzicato.context` at an OfflineAudioContext (`render.ts`);
  timed steps go through `at()`, never timers. `vite.config.ts` resolves `pizzicato` to
  `shared/entry.ts`, which undoes the library's page-wide `AudioNode.connect` patch.
- Sortable.js: read the trap list in `packages/sortablejs/shared/lifecycle.ts`. One drag per page lives in
  module state: cards script touch drags through `shared/drive.ts` (one page-wide queue) and tear down with
  `release()`, since `destroy()` ends any drag on the page. Plugins mount once per page (`mountOnce`).
- Zdog: build on `packages/zdog/shared/stage.ts` (`createStage`, trap list), which sizes the
  canvas or svg before the example's own `new Zdog.Illustration({ element: stage.element })`
  reads it. Docs are the zzz.dog source (`metafizzy/zdog-docs`); its `demos/` folder stays out.
- Marked: build on `packages/marked/shared/stage.ts` (`createStage`, trap list) and `shared/demo.ts`, whose
  cards type sample Markdown and re-render each step. Never `marked.use()` on the global: `new Marked()` per
  mount. HTML reaches the page through `doc.show()`/`putHtml()` (DOMPurify, offline images, inert links).
- Tippy.js: build on `packages/tippy-js/shared/stage.ts` (`createStage`, trap list). Cards drive tips
  with `stage.ghost`, which sends events to the element only, never to the document (other cards'
  tips listen there). Pass elements, never selector strings, and `appendTo: stage.root`.
- Fuse.js: build on `packages/fuse-js/shared/stage.ts` (`createStage`, trap list: several docs claims are
  wrong for 7.5.0) with `searchBox`/`typeLoop`, `resultList`, `shelf` and `highlight`. FuseWorker loads its
  script from `import workerUrl from 'fuse.js/worker-script?url'`; cards never run plain Fuse on big lists.
- Papa Parse: build on `packages/papaparse/shared/stage.ts` (`createStage`, trap list) and its
  views (`csvView`/`csvEditor`, `dataTable`, `flow`). Downloads go to `shared/fake-server.ts`
  (an XMLHttpRequest subclass answering https://data.example in memory); never with `worker`.
- Dexie.js: build on `packages/dexie-js/shared/stage.ts` (`createStage`, trap list). Name databases
  with `stage.dbName()` and pass them to `stage.own()`, which deletes them on cleanup; show the data
  with `shared/table-view.ts` (a liveQuery grid that flashes changes) and drive steps with `tour()`.
- Ky: build on `packages/ky/shared/stage.ts` (`createStage`, trap list). Every request goes through
  the pretend server via Ky's own `fetch` option (`ky.extend({fetch: server.fetch})`) to an
  `https://*.example` URL; a guard rejects *.example requests that skip it. The wire picture and
  timeline read the server's events, so what travelled is always visible.
- VFX-JS: build on `packages/vfx-js/shared/stage.ts` (`createStage`, trap list). Every `new VFX()` spreads
  `stage.vfxOpts` and goes through `stage.own()`, which clips its window-sized canvas to the stage and frees
  the WebGL context. Cards scroll-reveal through `shared/scroll-sim.ts` and fake the mouse with `shared/pointer.ts`.
- Wretch: build on `packages/wretch/shared/stage.ts` (`createStage`, trap list) and `shared/server.ts`, an
  in-memory server each chain reaches through `.fetchPolyfill(server.fetch)`, so nothing touches the network.
  Show the traffic with `wire` (requests flying), `timeline` (timing), `envelope` (what was sent), `chips`.
- Zod: build on `packages/zod/shared/stage.ts` (`createStage`, trap list: many docs claims are wrong for
  4.6.7) with `checkpoint`, `sampleRows`/`schemaTour`, `valueView`. `z.config()` is page-wide and messages
  are built lazily: call it inside `error-config.ts` `keepConfig()` and read issues with `settle()`. Use
  `z.registry()` per mount, never ids on `z.globalRegistry`.
- css-doodle: build on `packages/css-doodle/shared/stage.ts` (`createStage`, trap list): `stage.doodle(code)` frames a
  `<css-doodle>` (code says `@grid: N / 100%`, not the docs' `60vmin`) with a live editor in full views; cards stay alive
  with `reroll` or `variants`. Addons are imported from `@css-doodle/addons/<name>` so `@use` never hits a CDN.
- TanStack Charts: build on `packages/tanstack-charts/shared/stage.ts` (`createStage`, trap list) and mount with
  `stage.own(mountChart(stage.box, …))`; the box's currentColor and `--ts-chart-N` tokens are the dark theme. A fixed
  scale domain needs an instance (`scaleLinear().domain(…)`): factories and a `domain` key re-infer it. Cards fake input
  with `stage.ghost()` on the container; package.json overrides charts' d3-selection so `zoomX` works.
- Vizzu: build on `packages/vizzu/shared/stage.ts` (`createStage`, trap list). Every chart is
  `stage.own(new Vizzu(stage.element, { style: darkStyle }))`; steps run through `stage.story()`,
  which loops and rewinds via `chart.store()`. tsconfig `paths` maps `vizzu` to the type-only
  `shared/vizzu-types.d.ts`, because the library's own shorthand `animate()` types never apply.
- Plotly.js: build on `packages/plotly-js/shared/stage.ts` (`createStage`, trap list); every example writes
  its whole `Plotly.newPlot(stage.div, data, {template: stage.template, …}, stage.config)` call. Data comes
  from `shared/data.ts` (the docs' plotly/datasets files, bundled); geo maps `await loadGeoAssets()`; tile
  maps use `shared/tiles.ts` (`darkMapStyle`, `landLayers`) and never draw map text (no glyphs offline).
- D2: build on `packages/d2/shared/stage.ts` (`createStage`, trap list) and `shared/playground.ts`; each
  main.ts writes its D2 source and compile options. Never `new D2()`: `stage.d2()` is the page's one queued
  engine (22 MB WASM). Icons come from `shared/icons.ts`, quoted (`icon: "${icons.x}"`). `test/d2-examples.test.ts`
  compiles every variant in Node; a variant that fails on purpose holds the comment `# (deliberate error)`.
- Leaflet 2 (`packages/leaflet`, on `leaflet@2.0.0-beta.4`): build on `shared/stage.ts` (`createStage`; traps in
  `shared/traps.md`), `stage.own(new LeafletMap(stage.box, …))`. Never a plain TileLayer/WMSTileLayer: `LocalTileLayer`
  and `LocalWMSTileLayer` send Leaflet's URLs (`https://tiles.example/…`, `wms.example`) to a pretend server that paints
  Natural Earth land; `test/leaflet-offline.test.ts` fails other URLs. Cards click through `shared/ghost.ts`.
- cosmos.gl: build on `packages/cosmos-gl/shared/stage.ts` (`createStage`; traps in `shared/traps.md`). Every graph is
  `stage.own(new Graph(stage.div, config, stage.device()))`: the stage's own luma device, because
  `Graph.destroy()` never frees the WebGL context. It runs on the repo's one luma.gl (9.4.2) although it
  declares ~9.3. Cards fake hover and clicks with `shared/ghost.ts`; layouts centre on `CENTER` (2048).
- AntV Infographic: build on `packages/infographic/shared/stage.ts` (`createStage`, trap list). Setup swaps the
  library's CDN fonts for bundled stand-ins and answers every icon/illus keyword offline; never `ref:search:`
  or an off-page `ref:remote:`. `registerResourceLoader` is page-wide: fall back to `offlineResource` and restore
  `installOfflineLoader()` on cleanup. JSX lives in a sibling `.tsx` with the docs' `@jsxImportSource` pragma.
- Penrose: build on `packages/penrose/shared/playground.ts` (traps in `shared/traps.md`); each main.ts writes its whole
  trio. Solves go through `shared/solver.ts`, one rAF loop with a frame budget, since `optimize()` blocks. Diagrams sit
  on light paper. `test/penrose-examples.test.ts` fails degenerate layouts (negative sizes, off canvas) for every card
  variation; `test/penrose-citations.test.ts` wants every Style function called to appear in a cited docs file.
- tsl-textures: build on `packages/tsl-textures/shared/stage.ts` (`createStage`, trap list) with `params()` (every
  parameter a uniform, the docs' snapshots as presets) and `model()`/`lineup()`. `vite.config.ts` maps the library's
  bare `three` to `three/webgpu`. The docs' parameter lists drift from the source: `shared/tsl-textures.d.ts` types
  each texture from its src `defaults`, and `test/tsl-textures-types.test.ts` fails when a bump changes them.
- Vega: build on `packages/vega/shared/stage.ts` (`createStage`, trap list); every example writes its whole
  spec and calls `stage.render(spec)` (dark config, offline loader for the docs' `data/*` files) or builds
  `new vega.View(vega.parse(spec, stage.config), {...stage.options})` and `stage.adopt`s it. Cards fake input
  with `stage.ghost(view)` (canvas renderer). The mount test (`test/vega-mount.ts`, in four shards) fails on
  any Vega warning.
- cobe: build on `packages/cobe/shared/stage.ts` (`createStage`, trap list). `stage.own(createGlobe(…))` right after
  creating: 2.0.1's `destroy()` keeps the WebGL context. Wrap every marker/arc id in `stage.id()`, since anchor names and
  `--cobe-visible-*` vars are page-wide. No loop or `onRender` in v2: animate with `stage.loop` + `update()`.
- postprocessing: build on `packages/postprocessing/shared/stage.ts` (`createStage`; traps in `shared/traps.md`). The manual's
  getting-started and custom-effects pages describe v7 (RenderPipeline, GData): follow the README and the src JSDoc. Each main.ts
  builds its own `stage.own(new EffectComposer(...))`; disabling the last pass needs `renderToScreen` moved by hand.
- Galacean: build on `packages/galacean/shared/stage.ts` (`createStage`, trap list). The physics backend, ShaderLab and
  shader names are page-wide statics, so every engine shares one ShaderLab and one PhysXPhysics (`physics: true`; never
  physics-lite) and custom shaders use `Shader.find(name) ?? Shader.create(…)`. PhysX's wasm comes from the package
  (`shared/physx.ts`), ambient light from a `.env` built in code (`shared/env.ts`): nothing loads from the CDN.
- AntV L7: build on `packages/l7/shared/stage.ts` (`createStage`; traps in `shared/traps.md`). Every example writes its
  whole `new Scene({ id: stage.container, logoVisible: false, map: new Map({...}) })` (the built-in Map from
  `@antv/l7-maps`: no tiles, no token) and `await stage.ready(scene)`, which frees the WebGL context on dispose. The
  basemap is `shared/world.ts`, images are data: URLs (`shared/images.ts`), cards fake input with `stage.ghost(scene)`.
  `vite.config.ts` aliases `@antv/l7-component` to its es build (its browser field is a UMD bundle with no exports).
- Embedding Atlas: build on `packages/embedding-atlas/shared/stage.ts` (`createStage`, trap list). The views draw only
  with WebGPU + `shader-f16` (this VPS has neither; charts, tables and the algorithms work). Mosaic examples use
  `stage.mosaic()`: the page's one bundled DuckDB (`shared/db.ts`, never Mosaic's CDN loader) and tables per mount.
  Give every `Label` a `level`; whole-Atlas cards use `cardZoom` and stay small.
- globe.gl: build on `packages/globe-gl/shared/stage.ts` (`createStage`, trap list). Every globe is
  `stage.own(new Globe(pane.container))` right after construction: it sizes it (width/height default to the
  window) and frees the WebGL context `_destructor()` keeps. Images come from `shared/textures.ts`, tiles from
  `shared/tiles.ts`, both painted in code (`test/globe-gl-offline.test.ts` fails any URL). Cards hover and click
  through `stage.ghost(globe)`; arcs need `ghost.arc()`.
- Zephyr3D: build on `packages/zephyr3d/shared/frame.ts` (`zephyrExample(import.meta.url, run)`; traps in `shared/traps.md`).
  The engine allows one `Application` per page and never disposes it, so each example runs in an iframe that re-imports
  its own module; write `new Application({ backend: backendWebGL2, canvas: stage.canvas, … })` as the docs do. Assets go
  through a MemoryFS (`shared/vfs.ts`, `textures.ts`, models from `shared/gltf/`); physics passes `wasmUrl` from
  `shared/physics.ts`. Load-time globals (`__ZEPHYR3D_REVERSE_Z__`, `__ZEPHYR3D_DEBUG_VIEWS__`) use the frame's `globals`.
- force-graph / 3d-force-graph (two galleries): build on each one's `shared/stage.ts` (`createStage`, trap list),
  `stage.own(new ForceGraph(stage.container))` right after construction: it sizes the graph (width/height default to
  the window) and in 3D frees the WebGL context `_destructor()` keeps. 2D panes are light paper: the defaults are drawn
  for a white page. Cards hover, click and drag through `stage.ghost(graph)`; drags queue page-wide, since d3-drag and
  DragControls keep page-wide state. A settled layout stops redrawing, so cards keep something moving.
- A-Frame: build on `packages/aframe/shared/frame.ts` (`aframeExample(import.meta.url, { setup, scene, run })`; traps in
  `shared/traps.md`). Custom elements, registries and leaked window listeners are page-wide, so each example runs in its own
  iframe that re-imports its module; `setup(AFRAME)` registers, `scene` is the docs' markup, `run(stage)` drives it. The
  iframe's CDN root is a pretend host serving fonts made in code (`fonts.ts`); any other remote URL throws.
- Fabric.js (`packages/fabric`): build on `shared/stage.ts` (`createStage`; traps there and in `shared/traps.md`):
  `stage.own(new Canvas(stage.el))`, sized by the element. The guides are v2–v5 and the API pages v6-rc4: write v7
  (ES imports, promises; `left`/`top` place the centre). Cards drive pointer input with `stage.ghost(canvas)`, which calls
  fabric's handlers directly, since a real mousedown listens on the document. Never change `ownDefaults`, prototypes,
  `config` or the filter backend without restoring them in the same tick; pictures come from `shared/images.ts`.
- Leafer UI: build on `packages/leafer-ui/shared/stage.ts` (`createStage`; traps in `shared/traps.md`):
  `stage.own(new Leafer({ view: stage.view, … }))` (or `App`), which destroys it synchronously. Cards drive input with
  `stage.ghost(engine)` (the engine's own `interaction.pointerDown/Move/Up`, never DOM events) and have document key
  events off. Images come from `shared/images.ts`; `test/leafer-ui-offline.test.ts` fails any non-data: `url:`.
- Paper Shaders (`packages/paper-shaders`): read `shared/traps.md`. Every example writes `new ShaderMount(stage.box, frag,
  uniforms, attrs, speed, frame, stage.minPixelRatio, stage.maxPixelCount)` with *every* uniform the GLSL declares (a missing one
  reads as 0; `stage.own()` throws in dev naming it). Presets and prop-to-uniform maps come from the vendored React wrappers.
  Images come from `shared/images.ts`, painted in code; `test/paper-shaders-offline.test.ts` fails any URL.
- VStory: build on `packages/vstory/shared/stage.ts` (`createStage`; traps in `shared/traps.md`). Write each story at a
  fixed design size with `scaleX/scaleY: 'auto'` and loop it with `stage.play(player)`, which builds a fresh Story and Player
  from a copy of the DSL every loop (a replayed story keeps the last run's state), so read `stage.current()`, not a held
  `player`. It brings its own VChart 2.0; pictures come from `shared/images.ts` (`test/vstory-offline.test.ts`).
- AntV G2: build on `packages/g2/shared/stage.ts` (`mountChart`; traps in `shared/traps.md`):
  `stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }))` and the whole
  `chart.options({...})` in main.ts; keyframe children need their own theme. Data comes from `shared/data.ts`
  (the repo's test datasets the docs fetch from their CDN); `test/g2-offline.test.ts` fails any URL. Cards drive
  interactions with `chart.emit(...)` or `shared/ghost.ts` (PointerEvents on the canvas).
- D3: build on `packages/d3/shared/stage.ts` (`createStage`; traps in `shared/traps.md`); each main.ts writes its whole
  drawing at `stage.width` × `stage.height`. Own timers and simulations with `stage.own()`; teardown interrupts every
  transition under the root. Data comes from `shared/data.ts` (the docs' RIAA and volcano files, world-atlas) and
  `shared/api.ts` (the docs' API index as a tree); `test/d3-offline.test.ts` fails any URL. Cards drive drag, zoom and
  brush with their own API or `stage.ghost()`, whose drags queue page-wide; `test/d3-citations.test.ts` checks tags.
- CesiumJS: build on `packages/cesium/shared/stage.ts` (`createStage`; traps in `shared/traps.md`):
  `stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, … }))`,
  which frees the WebGL context `destroy()` keeps. `scripts/vite/cesium-assets.ts` serves Cesium's Workers/Assets at
  `<base>/cesium/`. Nothing touches ion: terrain is `CustomHeightmapTerrainProvider`, models are data: URLs from
  `shared/models.ts`, and `test/cesium-offline.test.ts` fails any widget without `baseLayer` or any remote URL;
  `test/cesium-citations.test.ts` wants every name imported from `cesium` in a cited docs file.
- Paper.js (`packages/paper-js`): build on `shared/stage.ts` (`createStage`; traps in `shared/traps.md`):
  `const scope = new paper.PaperScope(); scope.setup(stage.canvas); stage.own(scope);`, which fits the scene and removes the
  scope's views and projects on cleanup. New items join the *active* scope, a page-wide variable: create them in timers,
  promises and DOM callbacks only through `stage.run/every/after/repeat` or `shared/controls.ts`. Mouse state is page-wide too,
  so cards drive input with `stage.ghost(scope.view)` (`View#dispatchMouseEvent`, one gesture at a time). Docs are pinned to
  the site's 0.17.0 commit (main describes 1.0). `test/paper-js-offline.test.ts` fails URLs and a `setup()` without `own()`.
- Mosaic vgplot (`packages/mosaic-vgplot`): build on `shared/stage.ts` (`createStage`; traps in `shared/traps.md`):
  `const { vg } = stage`, a `createAPIContext` on a coordinator and DuckDB connection of the mount's own; call it as
  `vg.plot(...)`, never destructured (the global coordinator throws). `vg.loadParquet('t', 'data/<file>.parquet')` works
  as in the docs: hyparquet decodes the bundled file, since DuckDB-WASM's parquet/json readers are downloaded extensions.
  Loaded tables are per-mount TEMP tables. Cards drive interactors with `stage.ghost`; `test/mosaic-vgplot-offline.test.ts`.
- dotLottie (`@lottiefiles/dotlottie-web`): build on `packages/dotlottie/shared/stage.ts` (`createStage`; traps in
  `shared/traps.md`, several docs methods are absent in 0.83.2): `stage.own(new DotLottie({ canvas: stage.canvas, data }))`, which
  destroys it even before the WASM is ready. Animations come as `data` from `shared/assets.ts` (the player repo's fixtures;
  .lottie files stored unpacked and re-zipped by `shared/zip.ts`) or as Lottie JSON written in code; never `src`. Cards
  drive state machines with `stage.ghost(dotLottie)`. `test/dotlottie-assets.test.ts` plays every asset in Node.
- party.js (`party-js`): build on `packages/party-js/shared/stage.ts` (`createStage`; traps in `shared/traps.md`). Every
  effect is `stage.own(confetti(target, { canvas: stage.canvas, … }))` or `createEffect({ canvas: stage.canvas, … })`: without
  `canvas` it draws on a page-wide top-layer overlay, and a provided canvas animates until its last effect is stopped. Point
  targets are page coordinates; `measureTarget(t, stage.canvas)` converts. Cards click and move through `stage.ghost`; image
  shapes use `shared/images.ts`. `test/party-js-offline.test.ts` fails URLs, a missing `canvas` and unowned effects.
- HyperFrames (`packages/hyperframes`): each example is a `composition.html` (shown first as source) that `main.ts` plays
  with `await createStage(el, ctx).play(composition, { files })` (`shared/stage.ts`; traps in `shared/traps.md`). Write the
  docs' jsDelivr script URLs with the installed version: `shared/libs.ts` swaps them for bundled copies, and nested `.html`
  files are served from memory (`shared/files.ts`). `test/hyperframes-offline.test.ts` fails other URLs. Shader transitions
  pre-capture frames: keep the stage's capture scale and check cards with `&keep=1`.
- raylib (C, not on npm; docs/pattern.md § A package not on npm): read `packages/raylib/shared/traps.md`. Each
  example is `main.c` built into `build/` and run by `shared/stage.ts` in an iframe (raylib's web shell); cards pass
  `--preview` in argv. `test/raylib-builds.test.ts` fails a build older than its C; nothing loads from files.
