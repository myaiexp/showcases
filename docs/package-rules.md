# Package rules

Rules for each gallery that bite when they are broken: the shared stage to build on, page-wide
state to leave alone, and what each package's offline test fails. Read your package's entry (and
its `shared/traps.md`) before building or changing its examples. Repo-wide rules stay in
[CLAUDE.md](../CLAUDE.md) § Rules that bite. Add an entry here when a new gallery ships.

- GSAP features that act on the whole window or the shared GSAP instance (ScrollSmoother,
  `normalizeScroll`, `gsap.matchMedia`, `defaults`/`config`, `exportRoot`) run in an iframe
  with its own GSAP via `packages/gsap/shared/frame.ts`, so they never take over the gallery.
  GSAP showcases: a `gsap.context` never drops finished tweens, so only long-lived things are
  created in it, and per-input or callback-chained tweens go through `shared/live.ts`
  (`createLive`). Callbacks of an animation or ScrollTrigger made in a context run with that
  context active, so tweens they start are recorded too: wrap such callbacks in
  `ctx.ignore(…)` or create the looping animation outside the context. ScrollTrigger statics (`refresh`, `getAll`, `killAll`, `update`, …) act on
  other cards' triggers too, so use the instance; every ScrollTrigger config names its
  `scroller`. `test/gsap-showcases.test.ts` fails these.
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
  (effects and `frame` loops excepted); a reference example that runs `animateLayout` also calls
  `releaseLayout(el)` (`shared/release-layout.ts`) after `scope.cancel()`, which
  `test/motion-layout-release.test.ts` checks by counting nodes. Card gestures go through `shared/pointer.ts`, one page-wide
  queue, because drag/press/pinch listen on window; `animateView` runs in `shared/view.ts`'s iframe.
  Motion showcases: a scope keeps interrupted or stopped animations (and every fired `delay()`)
  until it ends, so the scope holds only gestures and observers, and every animation runs on a
  named slot of `shared/live.ts` (`live.slot(key).animate(…)`, `.layout(…)`), which stores one per
  key outside any scope; timers are `live.after` / `live.every`. `animateLayout` keeps a node (and
  its element) on a page-wide root until a layout update removes the element: pass the piece's root to
  every `layout(root, …)` call, remove layout-animated elements only inside an update, and `live.kill()`
  releases the rest. Cards build no gestures and drive
  the piece's own actions. `test/motion-showcases.test.ts` fails `animate`/`animateLayout`/`delay`
  imports, `scroll()` without `container`, window-level `resize()` and unpaired frame loops.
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
  Showcases draw their own scene instead: cards through `shared/replay.ts` (`renderPreview`: the
  scripted performance rendered offline, its cues and ears replayed), the full view through
  `shared/live.ts` (`openLive`) and `shared/ears.ts` (`liveEars`, `bands`).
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
  Showcases use `shared/showcase-stage.ts` instead (`createShowcaseStage`: a root filling the mount element, layered
  doodles, `stage.ghost` for cards); `test/css-doodle-showcases.test.ts` guards them. caxi needs SwiftShader for
  `@scene`/`@pattern`/`@shaders` (`CHROME_DEVTOOLS_AXI_CHROME_ARGS='--enable-unsafe-swiftshader --use-angle=swiftshader'`).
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
  Showcases pass `{ fill: true }` (root fills the mount element, lay out in `stage.onResize`) and load fonts through
  `shared/fonts.ts`; pure models live beside them with a `test/d3-<slug>.test.ts`.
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
  so cards drive input with `stage.ghost(scope.view)` (`View#dispatchMouseEvent`, one gesture at a time). Showcases pass
  `fill: true` (canvas fills the mount element, `onResize` for layout; traps § Showcases). Docs are pinned to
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
- Charming (`charmingjs`, which ships no types: ours are `packages/charming/shared/charmingjs*.d.ts`): build on
  `shared/stage.ts` (`createStage`; traps in `shared/traps.md`). Every renderer is
  `stage.own(cm.canvas|webgl|terminal({…, dpi: stage.dpi}))`, which frees the WebGL context or the terminal's WASM grid;
  animate with `stage.loop`, since `render()` draws one frame. GLSL interpolation has sharp edges (numbers become uniform
  names, nested functions break). Pretext layouts await `loadInter()`. `test/charming-offline.test.ts` fails URLs,
  unowned renderers and bare rAF/timers.
- raylib (C, not on npm; docs/pattern.md § A package not on npm): read `packages/raylib/shared/traps.md`. Each
  example is `main.c` built into `build/` and run by `shared/stage.ts` in an iframe (raylib's web shell); cards pass
  `--preview` in argv. `test/raylib-builds.test.ts` fails a build older than its C; nothing loads from files.
- textmode.js (`textmode.js`, with the `textmode.filters.js` and `textmode.figlet.js` add-ons): build on
  `packages/textmode-js/shared/stage.ts` (`createStage`; traps in `shared/traps.md`). Every sketch is
  `stage.own(textmode.create({ ...stage.size, … }))`, which moves its body-appended canvas into the pane and
  destroys it (loop, listeners, WebGL context) on cleanup. Key listeners are on `window`, so every mounted card hears
  every key; cards drive the mouse with `stage.ghost(t)`. Images, video and FIGfonts are made in code.
  `test/textmode-js-offline.test.ts` fails URLs, non-`data:` loader paths, unowned sketches and bare rAF/timers.
  Showcases use `createStage(el, ctx, { fill: true })`, `stage.pointer` (mouse and touch as one stream: a touch
  never reaches textmode's mouse events), `fontSize: stage.fontSize(px)` and key listeners on `stage.root`;
  `test/textmode-js-showcases.test.ts` guards them.
- A5 (`a5-js`): build on `packages/a5/shared/stage.ts` (`createStage`) and `shared/map.ts` (`createMap`, a
  d3-geo canvas globe; traps in `shared/traps.md`). Examples write their own A5 calls and pass rings from
  `cellToBoundary` to `map.cell`/`map.cells`, which reverse A5's counter-clockwise winding for d3. Coordinates
  are a5-js's branded `LonLat`: make them with `ll()`/`lls()`. The root `pnpm.overrides` pins deck.gl's a5-js
  to the same version. `test/a5-offline.test.ts` fails requests, URLs, bare timers/rAF and coverings iterated
  without `uncompact()`.
- Quickdraw (`@quickdrawjs/core`): build on `packages/quickdraw/shared/stage.ts` (`createStage`, `stage.pane()` per
  board; traps in `shared/traps.md`). Each example writes its own `createQuickdraw({...})` inside `stage.own(...)`,
  with `hideUi: stage.preview`. Cards drive the real tools with `shared/ghost.ts`, which keeps scripted presses
  from focusing the board; the ghost never uses the text or note tool (a focused textarea). `setStyle` restyles a
  live selection, so clear it before choosing the pen. `test/quickdraw-offline.test.ts` fails requests, URLs, bare
  timers/rAF, listeners without a signal, boards outside `stage.own`, unclosed BroadcastChannels, unrevoked object
  URLs, clipboard calls and un-namespaced or card-side `localStorage` writes.
- Pts (`pts`): build on `packages/pts/shared/stage.ts` (`createStage`, `stage.pane()` per space; traps in
  `shared/traps.md`). Each example writes its own `stage.own(new CanvasSpace(stage.pane()).setup({...}))` (or
  `SVGSpace` on `stage.pane({ svg: true })`), its players and form calls; `stage.own` calls `space.dispose()`.
  Sketches that read the pointer get it from `shared/ghost.ts`, which dispatches real PointerEvents to the space
  and steps aside for the reader's own pointer. Generate in `space.innerBound`: `start(bound)` is in page
  coordinates. `Num.seed` is page-wide. `test/pts-offline.test.ts` fails requests, URLs, non-`data:`/`blob:`
  loads, bare timers/rAF, listeners without a signal, spaces outside `stage.own`, `quickStart`/`namespace`,
  `UI.registerShape`, recorders, and Sound use without `audio: true` in meta. Showcases use `createStage(el, ctx, { fill: true })`
  (root fills the mount element, no caption or bar, the piece's own overlay controls on `stage.root`).
- wavesurfer.js (`wavesurfer.js`): build on `packages/wavesurfer/shared/stage.ts` (`createStage`, `stage.pane()` per
  instance; traps in `shared/traps.md`). Each example writes its own `stage.own(WaveSurfer.create({ container: stage.pane(),
  url: stage.audio('<sample>'), … }))` and its plugins. Audio is synthesized in `shared/samples.ts` and handed over as
  blob: URLs; cards animate with `stage.drift(ws)` (`setTime`, no playback) and `stage.own` mutes them. Pointer-driven
  cards use `shared/ghost.ts` on `ws.getWrapper()` or `region.element` (shadow DOM, composed events).
  `test/wavesurfer-offline.test.ts` fails URLs and literal `url`/`load` sources, unowned instances, bare timers/rAF,
  listeners without a signal, `autoplay: true`, unclosed AudioContexts and microphone calls a card could reach.
- Monaco Editor (`monaco-editor`): every example is `export default monacoExample(import.meta.url, async (stage) => {…})`
  (`packages/monaco-editor/shared/example.ts`; stage in `shared/stage.ts`, traps in `shared/traps.md`) and writes its own
  `stage.own(monaco.editor.create(stage.pane(), {…}))`. `shared/setup.ts` sets the Vite workers and keeps the page on
  `vs-dark`. The theme, language registrations, providers, language-service defaults and global commands are one per
  window, so an example that touches them passes `{ frame: true }` and runs in an iframe (`shared/host.ts`) that imports
  its module again and so gets its own Monaco. Cards type with `stage.type` and open widgets with `editor.trigger`.
  `test/monaco-editor-offline.test.ts` fails requests, non-`.example` URLs, schema requests, unowned editors, models and
  window events, bare timers/rAF, listeners without a signal, and window-wide calls in an unframed example.
- Tegaki (`tegaki`): build on `packages/tegaki/shared/stage.ts` (`createStage`, `stage.pane()` per writing area; traps in
  `shared/traps.md`). Each example writes its own `stage.own(new TegakiEngine(stage.pane(), { text, font, time, plugins }))`
  and sets the pane's `style.fontSize`; `<tegaki-renderer>` elements go in a pane after `registerTegakiElement()`. The shaper
  registry is page-wide: `shared/setup.ts` registers harfbuzz once and no example calls `registerShaper` (opt out with
  `shaper: false`). Fonts are the `tegaki/fonts/*` bundles, served by the app; import the CJK ones (klee-one, lxgw-wenkai)
  only where needed. `test/tegaki-offline.test.ts` fails requests, URLs, unowned engines, bare timers/rAF, listeners without
  a signal, `registerShaper`, `customElements.define`, and `createPlugin` names that repeat or shadow a built-in.
- melonJS (`melonjs`): every example is `export default melonExample(import.meta.url, async (stage) => {…})`
  (`packages/melonjs/shared/frame.ts`; traps in `shared/traps.md`). The state manager, event bus, loader, input, audio and
  timers are module state, so each example runs in an iframe that imports its module again. Write
  `new Application(w, h, { ...stage.settings, … })`: it pins WebGL 2 with `failIfMajorPerformanceCaveat: false`, since the
  default refuses SwiftShader and `AUTO` falls back to Canvas. The `backgroundColor` setting only paints the page behind
  the canvas; colour the frame with `app.renderer.backgroundColor.parseCSS(…)`. Art, maps and sound are made in code.
  `test/melonjs-offline.test.ts` fails requests, non-`data:` sources, an Application without `stage.settings`,
  `setFocusEvents`, window timers/rAF, and sound in an example without `audio: true`.
- Univer (`@univerjs/presets` and the Apache `@univerjs/preset-*` packages; Pro `@univerjs-pro/*` stays out): every
  example is `export default univerExample(import.meta.url, async (stage) => {…})` (`packages/univer/shared/example.ts`;
  stage in `shared/stage.ts`, traps in `shared/traps.md`) and writes its own `stage.own(createUniver({…}))` with
  `darkMode: true` and `container: stage.pane()`, `disableAutoFocus: true` in the core preset. `shared/setup.ts` injects
  every preset's CSS once, minus its page-wide scrollbar reset. Dark mode (a class on `<html>`) and the theme (CSS
  variables on `:root`) are page-wide, so light mode, `theme`, `setTheme` and `toggleDarkMode` run with `{ frame: true }`
  in an iframe (`shared/host.ts`). UI calls wait for `stage.rendered(univerAPI)`. `test/univer-offline.test.ts` fails
  requests, URLs other than example.com link targets, Workers, Pro imports, Univer CSS imports, unowned instances, bare
  timers/rAF, listeners without a signal, light or themed instances outside a frame, and presets without disableAutoFocus.
- number-flow (`number-flow`): build on `packages/number-flow/shared/stage.ts` (`createStage`; traps in
  `shared/traps.md`), which holds no number-flow code: each example creates its own `<number-flow>` elements, sets their
  properties, appends them to `stage.root` and then calls `update()` (the first update never animates, nor does one on an
  element with no size). Import `continuous` and `Plugin` from `number-flow/plugins` (the root's 0.6.2 types miss them).
  The element names and `NumberFlow.defaultProps` are page-wide: never assign `defaultProps`, and give any element you
  define from `number-flow/lite` a unique `nf-` name. `test/number-flow-offline.test.ts` fails requests and URLs, bare
  timers/rAF, listeners without a signal, `defaultProps`, `customElements.define`, duplicate or non-`nf-` `define()`
  names, and an example that creates an element without importing the module that defines it.
- Swiper (`swiper`): build on `packages/swiper/shared/stage.ts` (`createStage`; traps in `shared/traps.md`), which holds
  no Swiper code: each example writes its own markup with `h()` (`shared/dom.ts`), its own `stage.own(new Swiper(el, {
  modules: [...] }))` and its own `swiper/css/*` imports. Pictures are painted in code (`shared/art.ts`); cards drag and tap
  through `shared/ghost.ts` (PointerEvents with their own pointerId). Hash Navigation and History rewrite the URL the
  gallery routes on, so they run in `shared/frame.ts`'s iframe with the UMD build. `destroy(true, true)` strips slide
  `style` attributes, so rebuilt sliders keep colours on a child. `test/swiper-offline.test.ts` fails requests, URLs,
  non-`data:` image sources, `injectStylesUrls`, bare timers/rAF, listeners without a signal, `new Swiper` outside
  `stage.own`, and HashNavigation, History, `swiper/bundle` or URL writes outside the frame.
- billboard.js (`billboard.js`): every example is `export default bbExample(import.meta.url, (stage) => {…})`
  (`packages/billboard-js/shared/example.ts`; stage in `shared/stage.ts`, traps in `shared/traps.md`) and writes its own
  `stage.own(bb.generate({ bindto: stage.root, … }))`, calling each resolver it uses (`type: bar()`, `...grid()`,
  `zoom: { enabled: zoom() }`) inside the body: registration is page-wide, so a missing call only fails when the example
  is opened first; `shared/setup.ts` still registers every optional module before any chart, because charts generated
  before `grid()`/`zoom()`/`subchart()`/`selection()` lack those option defaults and throw on redraw. The stage interrupts
  every d3 transition under its DOM before destroying charts (`destroy()` misses billboard's randomly named ones).
  Theme stylesheets are injected scoped to `[data-bb-theme]` by `shared/theme.ts` (they carry unprefixed selectors
  such as `.selection`); never import a `billboard.js/dist/*.css`. `billboard.js/canvas` resolvers
  put no-op shape modules on the shared prototype and break SVG charts, so canvas examples, non-dark themes and
  `bb.defaults` run with `{ frame: true }` in an iframe of their own (`shared/host.ts`). `test/billboard-js-offline.test.ts`
  fails requests, non-`blob:`/`data:` `url`s, bare timers/rAF, listeners without a signal, a `bb.generate` without
  `bindto` or outside `stage.own`, missing resolver calls, theme CSS imports, and canvas, themed or defaults examples
  outside a frame.
- FullCalendar (`fullcalendar` v7, with `@fullcalendar/rrule` and `@fullcalendar/icalendar`; Premium resource and timeline
  views stay out): build on `packages/fullcalendar/shared/stage.ts` (`createStage`; traps in `shared/traps.md`), which holds
  no FullCalendar code: each example writes its own `stage.own(new Calendar(stage.root, { ...stage.options, plugins: [<theme>,
  <views>] }))`, imports its theme's `theme.css` and calls `render()`. `shared/setup.ts` loads `skeleton.css` and each stock
  theme's default palette page-wide (popovers and drag mirrors are appended to `<body>`, so a palette has to reach it);
  any other palette declares the same `:root` variables, so it is imported `?inline` and scoped with `stage.palette(css)`.
  Cards draw the calendar at twice the card size and scale it by 0.5, and show interaction through the API on a timer.
  `test/fullcalendar-offline.test.ts` fails requests, URLs other than example.com link targets and `blob:` feeds, Google
  Calendar sources, bare timers/rAF, listeners without a signal, a `new Calendar`/`Draggable` outside `stage.own`, a
  calendar without `...stage.options`, a theme plugin without its `theme.css`, palette or skeleton CSS imports,
  `globalPlugins`/`globalLocales`, `global.js` builds, and `{ html }` content built from anything but a literal.
- Blockly (`blockly` 13 and the lockstep `@blockly/*` plugins): build on `packages/blockly/shared/stage.ts` (`createStage`;
  traps in `shared/traps.md`), which holds no block, toolbox or generator code: each example writes
  `stage.own(Blockly.inject(stage.root, { ...stage.options, … }))`. `stage.options` carries `media`, which
  `scripts/vite/blockly-media.ts` serves from the installed `blockly/media` (the sprite and cursor CSS is injected once per page
  from the first workspace's path), plus the dark theme and no sounds in cards. Scripted card demos use `stage.demo`, which
  stops in the full view at the reader's first pointer or key press. Blockly's registries are page-wide: block
  types, generators, fields, extensions, renderers and themes are defined at module level under example-unique names;
  context-menu items, shortcuts and serializers are registered per mount and unregistered on dispose; shared generators'
  `STATEMENT_PREFIX`-style settings are restored in `finally`. Generated JavaScript runs in `js-interpreter`, never `eval`.
  `test/blockly-offline.test.ts` fails requests and URLs, a `media` option, bare timers/rAF, listeners without a signal,
  an inject outside `stage.own` or without `...stage.options`, `eval`, unpaired registry registrations, `setLocale`,
  `Css.register`, `dialog` handlers, changed built-in `Msg` keys, unrestored shared-generator settings, and a block type
  defined by two examples or redefining a built-in.
- AG Charts (`ag-charts-community` 14, Community only: every Enterprise page and block stays out, and nothing imports
  `ag-charts-enterprise`): build on `packages/ag-charts/shared/stage.ts` (`createStage`; traps in `shared/traps.md`), which
  holds no chart options: each example writes its own `stage.own(AgCharts.create({ ...stage.options, … }))`, where
  `stage.options` is the stage's sized container and `theme: 'ag-default-dark'`, and spreads it into every full `update()`
  too. `shared/setup.ts` registers `AllCommunityModule` once per page; the module-registry examples pass `modules` per
  chart. Cards draw the chart at 466×333 scaled by 0.6, and show hover tooltips and highlighting with `shared/ghost.ts`
  (mouse and pointer events on the chart's series area, positions as fractions of that area). Animation is Enterprise,
  so live cards change data on a stage timer. `test/ag-charts-offline.test.ts` fails requests, URLs, non-`data:`/`blob:`
  image urls, bare timers/rAF, listeners without a signal, an `AgCharts.create` outside `stage.own` or without
  `...stage.options`, `ModuleRegistry` calls, licence keys, `innerHTML` writes, and `download()` outside a full-view button.
- NiiVue (`@niivue/niivue` 0.69, WebGL2): build on `packages/niivue/shared/stage.ts` (`createStage`; traps in
  `shared/traps.md`). Each example writes `const nv = stage.own(new Niivue({ ...stage.options, … }))` and
  `await nv.attachToCanvas(stage.canvas)`; `own` runs `nv.cleanup()` and loses the WebGL context, which `cleanup`
  alone keeps. Multi-viewer examples take canvases from `stage.canvases(n)`, and cards turn renders with
  `stage.spin(nv)`. The only real scan is the docs' MNI152 template, vendored with the docs and served by the app
  (`shared/data.ts` `MNI152`); stat maps, atlases, CT and Shepp-Logan phantoms, DTI maps, a 4D run, a 2 mm MNI152 for busy cards (`shared/lowres.ts`), cortex surfaces
  (surface nets on MNI152), tracts and connectome regions are generated once per page as blob: files with a
  `name` (`shared/volumes.ts`, `phantoms.ts`, `meshes.ts`). `test/niivue-offline.test.ts` fails requests, URLs,
  literal `url:` strings, a `new Niivue` outside `stage.own` or without `...stage.options`, bare timers/rAF,
  listeners without a signal, saves outside a full-view button, and `registerLoader` (per instance:
  `nv.useLoader`). Check cards with `&keep=2` (Chrome's 1.2 GB cap holds only a few live NiiVue cards), or with `laxi screenshot` when caxi's Chrome has no WebGL. `addColormap` names are prefixed `nvg-` and `setGamma` is reset on dispose: both are page-wide.
- opentype.js (`opentype.js` 2.0, Canvas 2D and SVG; no types shipped, so `packages/opentype-js/shared/opentype.d.ts`
  declares them from the README and `src/`): build on `packages/opentype-js/shared/stage.ts` (`createStage`; traps in
  `shared/traps.md`), which gives a DPR-scaled canvas, or an `<svg>` with `{ svg: true }`, and a light pane with `{ paper: true }`
  for `drawPoints`/`drawMetrics`, whose colours are hard-coded for white. Import with `import * as opentype` (the ESM build has no
  default export). Fonts are the opentype.js repo's own OFL/Apache test fonts, vendored with the docs and loaded with
  `opentype.parse(await fontFile('…'))` (`shared/fonts.ts`, one fetch per file per page); colour (COLR/CPAL) fonts are built in
  code (`shared/color-font.ts`), since none of the vendored fonts has those tables. `Font.prototype.defaultRenderOptions` is one
  object for every font on the page: replace a font's copy, never write into it. `Font.getPath`/`Font.draw` ignore the `fill` option: set `path.fill` on the result. A crafted glyph needs an explicit `index`, and a
  crafted font `kerningPairs = {}`. A `FontFace` made from `toArrayBuffer()` is named `otjs-…` and deleted on dispose.
  `test/opentype-js-offline.test.ts` fails fetches outside `shared/fonts.ts`, URLs, `load()`/`loadSync()`/`download()`, bare
  timers/rAF, listeners without a signal, `innerHTML`, unrevoked blob: urls, writes into `defaultRenderOptions` or any
  prototype, a `FontFace` without `document.fonts.delete`, and file downloads outside a full-view button.
- tsParticles (`@tsparticles/engine` 4.6, Canvas 2D): build on `packages/tsparticles/shared/stage.ts` (`await createStage`;
  traps in `shared/traps.md`). The page has one engine, `tsParticles`, and it closes registration on its first load, so
  `shared/engine.ts` registers `@tsparticles/all`, all 22 presets, eight palettes and the confetti, fireworks, ribbons and
  particles bundles once, before any example loads. An example that registers its own shape, preset, palette, easing or
  plugin does it on `freshEngine()` (`shared/fresh-engine.ts`). Every load is
  `stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, … } }))`, with
  `interactivity.detectsOn: 'canvas'` (the default `'window'` listens on the document). Bundles fire through
  `.create(canvas)` on a canvas in the stage. Cards drive hover and click modes with `stage.ghost`.
  `test/tsparticles-offline.test.ts` fails requests, URLs, non-`data:`/`blob:` image sources, loads without `element`,
  `fullScreen: false` or `stage.own`, missing or `'window'` `detectsOn`, registration on the page engine, the bundles'
  direct calls, `sounds`, bare timers/rAF, listeners without a signal and `innerHTML`.
- navcat (`navcat` 0.4.1 with `navcat/blocks` and `navcat/three`, three.js WebGL): build on `packages/navcat/shared/stage.ts`
  (`createStage`; traps in `shared/traps.md`), which owns the one `WebGLRenderer` and loses its context on dispose. Levels are
  three.js meshes from `shared/levels*.ts` in light clay with `polygonOffset`, so the navmesh helper (which paints area 0 black)
  reads as dark walkable ground; examples pass `level.meshes` to `getPositionsAndIndices` themselves. Query, crowd and filter
  examples generate with `navOptions({...})` (`shared/options.ts`, the README's quick-start values); generation examples write
  every option out. Show navcat/three helpers with `stage.show(create…Helper(...))` (it also undoes navcat/three's black
  Boxes and Points) and swap them with `stage.drop`. Make query
  filters with `createDefaultQueryFilter()`: `DEFAULT_QUERY_FILTER` is shared by every card. `test/navcat-offline.test.ts` fails
  requests, URLs, three.js loaders, a renderer or WebGL context outside the stage, helpers outside `stage.show`/`stage.own`,
  writes to the shared filters, bare timers/rAF, listeners without a signal, `innerHTML` and downloads outside a full-view button.
  caxi's Chrome has no WebGL on the VPS: check cards with `laxi screenshot` (chrome-headless-shell).
- Phaser (`phaser` 4.2.1, WebGL): every game is `stage.own(new Phaser.Game({ ...stage.config, … }))` on
  `packages/phaser/shared/stage.ts` (`createStage`; traps in `shared/traps.md`). `stage.own` destroys the game at once
  (`Game.destroy` only flags it for the next step) and loses its WebGL context, which Phaser never does; it also replaces
  the game's scale parent check, whose scroll bug emitted a same-size `resize` twice a second. The config pins
  WebGL, FIT scaling at 800×600 into `stage.root`, no audio and `input.keyboard.target: stage.root` (Phaser's default is
  window, where captured arrows and space stop the page scrolling); a `scale` or `input` key spreads the stage's first.
  Textures are drawn in code (`graphics.generateTexture`, canvas textures, `data:` URLs). Cards drive pointer handlers
  with `stage.ghost(game)`, which sends mouse events to the canvas in game pixels. `test/phaser-offline.test.ts` fails
  requests, URLs, asset file names, games outside `stage.own` or without the config spread, `game.destroy`, bare
  timers/rAF, listeners without a signal, `innerHTML`, sound without `audio: true` in meta, and
  `GameObjectFactory`/`GameObjectCreator.register` without `remove`, `PluginCache` registration or writes into `Phaser.*`.
  Showcases (small complete games) use `createStage(el, ctx, { fill: true })`: the game is the whole mount element
  at `stage.res` device pixels per CSS pixel, resized with it, with no caption or bar, and they build on
  `shared/game/` (CSS-pixel view and HUD cameras, Inter text, a touch `Stick`, the attract/play/over `createFlow`,
  bests for human runs only, normal maps from height canvases); see `shared/traps.md` § Showcases. The offline
  test holds `shared/game/` to the examples' cleanup rules.
  caxi's Chrome has no WebGL on the VPS: check cards with `laxi screenshot` (chrome-headless-shell), or caxi with
  `CHROME_DEVTOOLS_AXI_CHROME_ARGS='--enable-unsafe-swiftshader --use-angle=swiftshader'`.
- Giro3D (`@giro3d/giro3d` 3.0.0 on three 0.187, which is past its `^0.180` peer range): build on
  `packages/giro3d/shared/stage.ts` (`createStage`; traps in `shared/traps.md`). Every Instance is
  `stage.own(new Instance({ target: stage.root, crs }))`: the stage disposes it last and forces its WebGL context
  lost, which `Instance.dispose()` never does. Giro3D renders only when notified, so animation goes in
  `stage.tick(instance, fn)`; `stage.orbit` puts MapControls on flat maps and turns the card camera. Nothing is
  downloaded: terrain is `HeightFunctionSource` (`shared/terrain.ts`, a custom `ImageSource`), imagery and the world
  are canvases (`shared/imagery.ts`, `shared/world.ts`). `test/giro3d-offline.test.ts` fails requests, URLs,
  server-backed sources (WMS, WMTS, vector tiles, Potree, OpenLayers tile services), Instances, controls, DrawTool,
  Viewshed, SunExposure and `Inspector.attach` outside `stage.own`, bare timers/rAF, listeners without a signal,
  `innerHTML`, and writes to page-wide state (CRS registry clears, `HttpConfiguration`/`Fetcher`, `ShaderChunk`).
  caxi needs `CHROME_DEVTOOLS_AXI_CHROME_ARGS='--enable-unsafe-swiftshader --use-angle=swiftshader'` for WebGL.
- Shiki (`shiki` 4.6.1 and its `@shikijs/*` companions): build on `packages/shiki/shared/stage.ts` (`createStage`;
  traps in `shared/traps.md`) and put Shiki's HTML on the page with `stage.show(target, html)` (DOMPurify, never
  innerHTML). The `codeToHtml`/`codeToTokens` shorthands share one page-wide highlighter: use them with bundled names
  only, never dispose it or load custom themes and grammars into it; a highlighter an example creates is
  `stage.own(await createHighlighter(…))`. Monaco examples are `export default shikiMonacoExample(import.meta.url, …)`
  (`shared/monaco-example.ts`), each in its own iframe, because `shikiToMonaco` patches `monaco.editor` for the whole
  window. `test/shiki-offline.test.ts` fails requests and URLs, bare timers/rAF, listeners without a signal,
  innerHTML, highlighters outside `stage.own`, writes to the shorthand singleton and unframed Monaco use.
- crashcat (`crashcat` 0.0.5 with `crashcat/three` and `mathcat` 0.0.13, three.js WebGL): build on
  `packages/crashcat/shared/stage.ts` (`createStage`; traps in `shared/traps.md`), which owns the one `WebGLRenderer` and
  loses its context on dispose. `shared/world.ts` runs `registerAll()` once (the shape and constraint registries are
  page-wide and only grow) and `quickWorld()` builds the README's two-layer world; examples about layers or settings write
  the world out. Give bodies meshes with `stage.view(world, body)`, which follows the body by id (bodies are pooled) and
  drops the mesh once it is removed; `stage.debug(debugRenderer.init(...))` owns a debug renderer. A custom shape takes
  its own `ShapeType.USER_n`. `test/crashcat-offline.test.ts` fails requests, URLs, three.js loaders, workers, a renderer
  or WebGL context outside the stage, `debugRenderer.init` outside `stage.debug`, `createShapeHelper` outside `stage.own`,
  bare timers/rAF, listeners without a signal, `innerHTML`, registry writes and two examples on one `USER_n`.
  caxi's Chrome has no WebGL on the VPS: check cards with `laxi screenshot` (chrome-headless-shell).
- Pretext (`@chenglou/pretext` 1.0.0): `setLocale` and `clearCache` are page-wide. A showcase that calls
  `setLocale(x)` calls `setLocale()` on cleanup (`test/pretext-offline.test.ts` checks it, and that showcases
  make no requests). Showcases load fonts through `packages/pretext/shared/fonts.ts` (`loadFonts()`, family
  names `SANS` / `SERIF`, which clears Pretext's cache once after loading) before preparing text. Pure layout
  modules are tested under `test/pretext-stub.ts`, the README's "outside a browser" `OffscreenCanvas`.
