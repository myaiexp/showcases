# Package rules

Each gallery's must-not-break rules: the shared stage to build on, page-wide state to leave
alone, and the test that fails a broken rule. Entries run by package slug. The detail behind
a rule, and every other surprise, is in the gallery's trap list if it has one (pattern.md §
Trap lists): read both before building or changing its examples. Repo-wide rules stay in
[CLAUDE.md](../CLAUDE.md) § Rules that bite. A new gallery with a shared stage, page-wide state
or an offline test gets an entry here.

The integrity test scans every package for network use (pattern.md § Adding an example), so an
offline test is for what that scan cannot see. Most offline tests (`test/<pkg>-offline.test.ts`)
fail **the common set**: network requests and URLs, bare timers/rAF (use the stage's), and listeners
without a signal. An entry says "the common set" where its test checks it, then lists what the test
adds. Two more checks are in most of those tests and are not repeated in the entries: elements appended
to `document.body`, `head` or `documentElement` (put them in the stage), and a `main.ts` without
`stage.dispose`. Where an example writes its own `mount`, end it with `return stage.dispose`: some tests
accept a cleanup that calls it, others only that literal return.

Scan source with `test/source-text.ts` (`stripComments`, `emptyStrings`, `callArgs`), which parses
it: a regex of your own takes a `/*` in a string for a comment and hides the code after it. WebGL
galleries are checked with caxi as pattern.md § Adding an example says (**WebGL needs caxi with
SwiftShader**).

- **A5** (`a5`): build on `shared/stage.ts` (`createStage`) and `shared/map.ts` (`createMap`, a d3-geo
  canvas globe). Pass rings from `cellToBoundary` to `map.cell`/`map.cells`, which fix A5's winding for d3;
  make coordinates with `ll()`/`lls()`. The root `pnpm.overrides` pins deck.gl's a5-js to the same version.
  `test/a5-offline.test.ts`: the common set, plus coverings iterated without `uncompact()`.
- **A-Frame** (`aframe`): build on `shared/frame.ts` (`aframeExample(import.meta.url, { setup, scene, run })`).
  Custom elements, registries and leaked window listeners are page-wide, so each example runs in its own
  iframe that re-imports its module; `setup(AFRAME)` registers, `scene` is the docs' markup, `run(stage)`
  drives it. Show a live value with `showStatus` and a history with `createLog` (`shared/log.ts`); drive
  a list of labelled steps with `runSteps`, a list of values with `cycleValues` and an on/off state with `flip`
  (`shared/steps.ts`: card timer, full-view buttons, select or checkbox; `test/aframe-step-examples.test.ts`
  checks a card does what its controls do; `test/aframe-step-effects.test.ts` checks on the real A-Frame that each
  step has an effect and lists every `runSteps` example, `test/aframe-switch-effects.test.ts` does so for on/off
  examples), a card's mouse with `tour` (`shared/ghost.ts`, stops listed in
  `test/aframe-ghost.test.ts`) and its keys with `holdKey` (`shared/card.ts`); look entities up with
  `q`/`qa` and read an attribute's raw text with `attributeText` (`shared/dom.ts`,
  `test/aframe-lookups.test.ts`), not `stage.scene.querySelector` or `Element.prototype.getAttribute`.
  The iframe's CDN root is a pretend host serving fonts made in code (`fonts.ts`); any other
  remote URL throws (`test/aframe-offline.test.ts`, `test/aframe-fonts.test.ts`).
  `test/aframe-gltf.test.ts` checks the glTF props built in code.
  `test/aframe-assets.test.ts` fails an `<a-asset-item>` that reads a glTF model as text, and media in
  `<a-assets>` that the scene waits for but that has no source.
  `test/aframe-net.test.ts` and `test/aframe-host.test.ts` cover the runtime guard and the iframe host.
  An example that removes its last light calls `restoreDefaultLights` (`shared/lights.ts`,
  `test/aframe-default-lights.test.ts`), or the scene goes dark.
  `test/aframe-boards.test.ts` checks that a text board follows the entity it reports.
  An animation with `startEvents` that ends where its event finds it needs a `from`, or it moves only once:
  `test/aframe-start-events.test.ts` fires each one twice and lists the examples that have one.
  So does a loop whose data changes while it runs (`test/aframe-animation-updates.test.ts`).
  Free a mesh the example made itself with `disposeObject3D` (`shared/dispose.ts`) before replacing or removing it
  (`test/aframe-dispose.test.ts`), and switch the scene's `reflection` with `reflectionSwitch`
  (`shared/reflection.ts`, `test/aframe-reflection.test.ts`).
  Test a component or a key-driven card on the real A-Frame with `entityScene` (`test/aframe-entities.ts`: entities
  under happy-dom, no renderer), as `test/aframe-components.test.ts` and `test/aframe-wasd-axes.test.ts` do.
  Call component, `utils` and `this` members directly (`el.components.sound!.playSound()`), or declare the
  type once in `shared/types.ts`: `test/aframe-casts.test.ts` fails a cast on them.
- **AG Charts** (`ag-charts`, `ag-charts-community` 14, Community only: no Enterprise page, block or
  `ag-charts-enterprise` import): build on `shared/stage.ts` (`createStage`), which holds no chart options.
  Each example writes `stage.own(AgCharts.create({ ...stage.options, … }))` and spreads `stage.options` into
  every full `update()`. `shared/setup.ts` registers `AllCommunityModule` once per page; the module-registry
  examples pass `modules` per chart. `test/ag-charts-offline.test.ts`: the common set, plus non-`data:`/`blob:`
  image urls, an `AgCharts.create` outside `stage.own` or without `...stage.options`, `ModuleRegistry` calls,
  licence keys, `innerHTML` and `download()` outside a full-view button. Check cards with `&warn=fail`.
- **anime.js** (`animejs`): reference examples use the shared scaffolding (`shared/timeline-scene.ts`,
  `drag-lanes.ts`, `fakedrag.ts` for scripted drags, `scroll-stage.ts` for an inner scroll container,
  `three-stage.ts` for the Three.js adapter, `controls.ts` for the control row and its inputs, `dom.ts` for
  elements and value cells). Showcases have no shared stage: each keeps its long-lived setup
  in a `createScope({ root })` reverted on cleanup and runs per-input animations outside it in a tracked set
  pruned on `a.completed || a.cancelled` (an overridden animation is cancelled: its `onComplete` never fires
  and its `then` never resolves). Line reveals with `splitText` run after `document.fonts.ready` (guarded
  against unmount) or inside `split.addEffect(...)`: while a webfont loads, its `lines` come back empty and it
  re-splits later, even after a revert. No offline test; showcases with pure logic (drop rules, seeded
  generators, path geometry) keep it in a module without DOM access, tested by `test/animejs-<slug>.test.ts`.
- **Babylon.js** (`babylon-js`): load Havok and Recast WASM once per page through
  `shared/{havok,recast}.ts` (Vite's dep bundling moves Havok's .wasm). Babylon has page-wide registries
  (glTF extensions, loader plugins, `RegisterMaterialPlugin`, `TransformNode.BillboardUseParentOrientation`);
  an example that touches one undoes it on cleanup, or attaches per instance instead
  (`test/babylon-js-stage-dispose.test.ts` covers the stage).
- **billboard.js** (`billboard-js`): every example is `export default bbExample(import.meta.url, (stage) => {…})`
  (`shared/example.ts`, stage in `shared/stage.ts`) and writes `stage.own(bb.generate({ bindto: stage.root, … }))`,
  calling each resolver it uses (`type: bar()`, `...grid()`, `zoom: { enabled: zoom() }`) inside the body:
  registration is page-wide, so a missing call only fails when the example is opened first.
  `shared/setup.ts` registers every optional module before any chart. The stage interrupts every d3
  transition under its DOM before destroying charts. Theme stylesheets go through `shared/theme.ts`, scoped to
  `[data-bb-theme]`; never import a `billboard.js/dist/*.css`. Canvas examples, non-dark themes and
  `bb.defaults` run with `{ frame: true }` in an iframe (`src/stage/framed-example.ts`): `billboard.js/canvas` resolvers
  break SVG charts. `test/billboard-js-offline.test.ts`: the common set, plus non-`blob:`/`data:` `url`s, a
  `bb.generate` without `bindto` or outside `stage.own`, missing resolver calls, theme CSS imports, and
  canvas, themed or defaults examples outside a frame.
- **Blockly** (`blockly`, `blockly` 13 and the lockstep `@blockly/*` plugins): build on `shared/stage.ts`
  (`createStage`), which holds no block, toolbox or generator code: each example writes
  `stage.own(Blockly.inject(stage.root, { ...stage.options, … }))`. `stage.options` carries `media`, which
  `scripts/vite/blockly-media.ts` serves from the installed `blockly/media`, plus the dark theme and no sounds
  in cards. Registries are page-wide: block types, generators, fields, extensions, renderers and themes are
  defined at module level under example-unique names; context-menu items, shortcuts and serializers are
  registered per mount and unregistered on dispose; shared generators' `STATEMENT_PREFIX`-style settings are
  restored in `finally`. Generated JavaScript runs in `js-interpreter`, never `eval`.
  `test/blockly-offline.test.ts`: the common set, plus a `media` option, an inject outside `stage.own` or
  without `...stage.options`, `eval`, unpaired registry registrations, `setLocale`, `Css.register`, `dialog`
  handlers, changed built-in `Msg` keys, unrestored shared-generator settings, and a block type defined by two
  examples or redefining a built-in.
- **CesiumJS** (`cesium`): build on `shared/stage.ts` (`createStage`):
  `stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, … }))`,
  which frees the WebGL context `destroy()` keeps. `scripts/vite/cesium-assets.ts` serves Cesium's
  Workers/Assets at `<base>/cesium/`. Nothing touches ion: terrain is `CustomHeightmapTerrainProvider`, models
  are data: URLs from `shared/models.ts`. `test/cesium-offline.test.ts` fails any widget without `baseLayer`
  or any remote URL; `test/cesium-citations.test.ts` wants every name imported from `cesium` in a cited docs
  file. Check cards with `--keep 1`.
- **Charming** (`charming`, `charmingjs`, which ships no types: ours are `shared/charmingjs*.d.ts`): build on
  `shared/stage.ts` (`createStage`). Every renderer is `stage.own(cm.canvas|webgl|terminal({…, dpi: stage.dpi}))`,
  which frees the WebGL context or the terminal's WASM grid; animate with `stage.loop`, since `render()` draws
  one frame. `test/charming-offline.test.ts` fails URLs, unowned renderers and bare rAF/timers.
- **Chart.js** (`chart-js`): build on `shared/stage.ts` (`createStage`); `shared/setup.ts` registers
  everything and sets dark `Chart.defaults` once, so an example that changes defaults or registries restores
  them. Cards fake the pointer with `shared/hover.ts` or `config-data.ts` `ghostCursor()` (non-bubbling)
  (`test/chart-js-stage-dispose.test.ts` covers the stage).
- **cobe** (`cobe`): build on `shared/stage.ts` (`createStage`). `stage.own(createGlobe(…))` right after
  creating: 2.0.1's `destroy()` keeps the WebGL context. Wrap every marker/arc id in `stage.id()`, since anchor
  names and `--cobe-visible-*` vars are page-wide. No loop or `onRender` in v2: animate with `stage.loop` +
  `update()`.
- **cosmos.gl** (`cosmos-gl`): build on `shared/stage.ts` (`createStage`). Every graph is
  `stage.own(new Graph(stage.div, config, stage.device()))`: the stage's own luma device, because
  `Graph.destroy()` never frees the WebGL context. Cards fake hover and clicks with `shared/ghost.ts`.
- **crashcat** (`crashcat`, `crashcat` 0.0.5 with `crashcat/three` and `mathcat` 0.0.13, three.js WebGL):
  build on `shared/stage.ts` (`createStage`), which owns the one `WebGLRenderer` and loses its context on
  dispose. `shared/world.ts` runs `registerAll()` once (the shape and constraint registries are page-wide and
  only grow) and `quickWorld()` builds the README's two-layer world; examples about layers or settings write
  the world out. Give bodies meshes with `stage.view(world, body)`; `stage.debug(debugRenderer.init(...))` owns
  a debug renderer. A custom shape takes its own `ShapeType.USER_n`. `test/crashcat-offline.test.ts`: the
  common set, plus three.js loaders, workers, a renderer or WebGL context outside the stage,
  `debugRenderer.init` outside `stage.debug`, `createShapeHelper` outside `stage.own`, `innerHTML`, registry
  writes and two examples on one `USER_n`.
- **css-doodle** (`css-doodle`): build on `shared/stage.ts` (`createStage`): `stage.doodle(code)` frames a
  `<css-doodle>` with a live editor in full views. An example that is only doodles is
  `export default doodleExample({…})` (`shared/doodle-example.ts`; `backdrop: false` drops the paper-white
  behind it); `shared/card-input.ts` scripts pointer paths for cards. Addons are imported from
  `@css-doodle/addons/<name>` so `@use` never hits a CDN. Showcases use `shared/showcase-stage.ts` instead
  (`createShowcaseStage`: a root filling the mount element, layered doodles, `stage.ghost` for cards);
  `test/css-doodle-showcases.test.ts` guards them. `@scene`/`@pattern`/`@shaders` are WebGL.
- **D2** (`d2`): build on `shared/stage.ts` (`createStage`) and `shared/playground.ts`; each main.ts writes its
  D2 source and compile options. Never `new D2()`: `stage.d2()` is the page's one queued engine (22 MB WASM).
  Icons come from `shared/icons.ts`, quoted (`icon: "${icons.x}"`). `test/d2-examples.test.ts` compiles every
  variant in Node; a variant that fails on purpose holds the comment `# (deliberate error)`.
- **D3** (`d3`): build on `shared/stage.ts` (`createStage`); each main.ts writes its whole drawing at
  `stage.width` × `stage.height`. Own timers and simulations with `stage.own()`; teardown interrupts every
  transition under the root. Data comes from `shared/data.ts` (the docs' RIAA and volcano files, world-atlas)
  and `shared/api.ts`; `test/d3-offline.test.ts` fails any URL. Cards drive drag, zoom and brush with their own
  API or `stage.ghost()`, whose drags queue page-wide; `test/d3-citations.test.ts` checks tags. A canvas over
  part of the stage is sized with `fitCanvas` (`shared/canvas.ts`), never by hand. Showcases pass
  `{ fill: true }` (lay out in `stage.onResize`) and load fonts through `shared/fonts.ts`; pure models live
  beside them with a `test/d3-<slug>.test.ts`.
- **deck.gl** (`deck-gl`): render on `createStage`'s device (`new Deck({device: stage.device})`) and clean up
  with `stage.release(deck)`: `Deck.finalize()` never frees the WebGL context. MapLibre examples use
  `shared/base-maps.ts`. No network in cards or full views: tiles, terrain and glTF are generated in code.
  MVTLayer, tiled TerrainLayer, Tile3DLayer and WMSLayer read `https://tiles.example/...` from
  `shared/tile-server.ts` via `loadOptions: tileLoadOptions()`; `test/deck-gl-tile-offline.test.ts` fails a
  tiled layer without helper loadOptions, or any other URL.
- **Dexie.js** (`dexie-js`): build on `shared/stage.ts` (`createStage`). Name databases with `stage.dbName()`
  and pass them to `stage.own()`, which deletes them on cleanup; show the data with `shared/table-view.ts` (a
  liveQuery grid that flashes changes) and drive steps with `tour()`.
- **dotLottie** (`dotlottie`, `@lottiefiles/dotlottie-web`): build on `shared/stage.ts` (`createStage`):
  `stage.own(new DotLottie({ canvas: stage.canvas, data }))`, which destroys it even before the WASM is ready.
  Animations come as `data` from `shared/assets.ts` (the player repo's fixtures; .lottie files stored unpacked
  and re-zipped by `shared/zip.ts`) or as Lottie JSON written in code; never `src`. Cards drive state
  machines with `stage.ghost(dotLottie)`. `test/dotlottie-offline.test.ts` guards the rules;
  `test/dotlottie-assets.test.ts` plays every asset in Node.
- **ECharts** (`echarts`): the trap list is in `shared/chart.ts`, which re-exports the inputs in
  `shared/controls.ts`. A `select` starts on its first value; assign the returned element's `value` for another.
  The option reference has one gallery section per series type (`Option: series.<type>`). Tags are option paths:
  `test/echarts-citations.test.ts` fails when a tag's name is not in the cited docs, usually a partial reached
  through `{{ use: }}` that `meta.docs` leaves out.
- **Embedding Atlas** (`embedding-atlas`): build on `shared/stage.ts` (`createStage`). Mosaic examples use
  `stage.mosaic()`: the page's one bundled DuckDB (`shared/db.ts`, never Mosaic's CDN loader) and tables per
  mount. Import `createNNDescent`, `createUMAP` and `createUMAPFromKNN` from `shared/algorithms.ts`: the
  library's own break each other when two are called before its WebAssembly has loaded
  (`test/embedding-atlas-wasm.test.ts`).
- **Fabric.js** (`fabric`): build on `shared/stage.ts` (`createStage`; traps there and in `shared/traps.md`):
  `stage.own(new Canvas(stage.el))`, sized by the element. The guides are v2–v5 and the API pages v6-rc4:
  write v7. Cards drive pointer input with `stage.ghost(canvas)`, which calls fabric's handlers directly, since
  a real mousedown listens on the document. Never change `ownDefaults`, prototypes, `config` or the filter
  backend without restoring them in the same tick; pictures come from `shared/images.ts`
  (`test/fabric-offline.test.ts`).
- **force-graph and 3d-force-graph** (`force-graph`, `3d-force-graph`, two galleries): build on each one's
  `shared/stage.ts` (`createStage`), `stage.own(new ForceGraph(stage.container))` right after construction: it
  sizes the graph (width/height default to the window) and in 3D frees the WebGL context `_destructor()` keeps.
  Cards hover, click and drag through `stage.ghost(graph)`; drags queue page-wide, since d3-drag and
  DragControls keep page-wide state. A settled layout stops redrawing, so cards keep something moving
  (`test/force-graph-offline.test.ts`, `test/3d-force-graph-offline.test.ts`).
- **FullCalendar** (`fullcalendar` v7, with `@fullcalendar/rrule` and `@fullcalendar/icalendar`; Premium
  resource and timeline views stay out): build on `shared/stage.ts` (`createStage`), which holds no
  FullCalendar code: each example writes `stage.own(new Calendar(stage.root, { ...stage.options, plugins:
  [<theme>, <views>] }))`, imports its theme's `theme.css` and calls `render()`. `shared/setup.ts` loads
  `skeleton.css` and each stock theme's default palette page-wide; any other palette declares the same `:root`
  variables, so it is imported `?inline` and scoped with `stage.palette(css)`.
  `test/fullcalendar-offline.test.ts`: the common set (URLs other than example.com link targets and `blob:`
  feeds), plus Google Calendar sources, a `new Calendar`/`Draggable` outside `stage.own`, a calendar without
  `...stage.options`, a theme plugin without its `theme.css`, palette or skeleton CSS imports,
  `globalPlugins`/`globalLocales`, `global.js` builds, and `{ html }` content built from anything but a literal.
- **Fuse.js** (`fuse-js`): build on `shared/stage.ts` (`createStage`) with `searchBox`/`typeLoop`,
  `resultList`, `shelf` and `highlight`. FuseWorker loads its script from
  `import workerUrl from 'fuse.js/worker-script?url'`; cards never run plain Fuse on big lists.
- **AntV G2** (`g2`): build on `shared/stage.ts` (`mountChart`):
  `stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }))` and the whole
  `chart.options({...})` in main.ts. Data comes from `shared/data.ts` (the repo's test datasets the docs fetch
  from their CDN); `test/g2-offline.test.ts` fails any URL. Cards drive interactions with `chart.emit(...)` or
  `shared/ghost.ts`.
- **G6** (`g6`): build on `shared/graph.ts` (`mountGraph`, trap list); every example writes its whole
  `new Graph({...})` spec with `theme: 'dark'`. Data comes from `shared/data.ts` (the repo's test datasets, the
  files the docs fetch from their CDN); images from `shared/images.ts`.
- **Galacean** (`galacean`): build on `shared/stage.ts` (`createStage`). The physics backend, ShaderLab and
  shader names are page-wide statics, so every engine shares one ShaderLab and one PhysXPhysics
  (`physics: true`; never physics-lite) and custom shaders use `Shader.find(name) ?? Shader.create(…)`. PhysX's
  wasm comes from the package (`shared/physx.ts`), ambient light from a `.env` built in code (`shared/env.ts`):
  nothing loads from the CDN.
- **Giro3D** (`giro3d`, `@giro3d/giro3d` 3.0.0 on three 0.187, past its `^0.180` peer range): build on
  `shared/stage.ts` (`createStage`). Every Instance is `stage.own(new Instance({ target: stage.root, crs }))`:
  the stage disposes it last and forces its WebGL context lost, which `Instance.dispose()` never does. Giro3D
  renders only when notified, so animation goes in `stage.tick(instance, fn)`; `stage.orbit` puts MapControls
  on flat maps and turns the card camera. Terrain is `HeightFunctionSource` (`shared/terrain.ts`), imagery and
  the world are canvases (`shared/imagery.ts`, `shared/world.ts`). `test/giro3d-offline.test.ts`: the common
  set, plus server-backed sources (WMS, WMTS, vector tiles, Potree, OpenLayers tile services); Instances,
  controls, DrawTool, Viewshed, SunExposure and `Inspector.attach` outside `stage.own`; `innerHTML`; and writes
  to page-wide state (CRS registry clears, `HttpConfiguration`/`Fetcher`, `ShaderChunk`).
- **globe.gl** (`globe-gl`): build on `shared/stage.ts` (`createStage`). Every globe is
  `stage.own(new Globe(pane.container))` right after construction: it sizes it (width/height default to the
  window) and frees the WebGL context `_destructor()` keeps. Images come from `shared/textures.ts`, tiles from
  `shared/tiles.ts`, both painted in code (`test/globe-gl-offline.test.ts` fails any URL). Cards hover and
  click through `stage.ghost(globe)`.
- **GSAP** (`gsap`): features that act on the whole window or the shared GSAP instance (ScrollSmoother,
  `normalizeScroll`, `gsap.matchMedia`, `defaults`/`config`, `exportRoot`) run in an iframe with its own GSAP
  via `shared/frame.ts`, so they never take over the gallery. Showcases: a `gsap.context` never drops
  finished tweens, so only long-lived things are created in it, and per-input or callback-chained tweens go
  through `shared/live.ts` (`createLive`). Callbacks of an animation or ScrollTrigger made in a context run
  with that context active, so tweens they start are recorded too: wrap such callbacks in `ctx.ignore(…)` or
  create the looping animation outside the context. ScrollTrigger statics (`refresh`, `getAll`, `killAll`,
  `update`, …) act on other cards' triggers too, so use the instance; every ScrollTrigger config names its
  `scroller`. `test/gsap-showcases.test.ts` fails page-wide GSAP calls, ScrollTrigger statics, a config without
  a `scroller`, more `ticker.add` than `ticker.remove`, network use, and document/window listeners other than
  `resize`. It does not check the `gsap.context`, `createLive` and `ctx.ignore` rules: review those by hand.
- **HyperFrames** (`hyperframes`): each example is a `composition.html` (shown first as source) that
  `main.ts` plays with `await createStage(el, ctx).play(composition, { files })` (`shared/stage.ts`). Write the
  docs' jsDelivr script URLs with the installed version: `shared/libs.ts` swaps them for bundled copies, and
  nested `.html` files are served from memory (`shared/files.ts`). `test/hyperframes-offline.test.ts` fails
  other URLs.
- **AntV Infographic** (`infographic`): build on `shared/stage.ts` (`createStage`). Setup swaps the library's
  CDN fonts for bundled stand-ins and answers every icon/illus keyword offline; never `ref:search:` or an
  off-page `ref:remote:`. `registerResourceLoader` is page-wide: fall back to `offlineResource` and restore
  `installOfflineLoader()` on cleanup. JSX lives in a sibling `.tsx` with the docs' `@jsxImportSource` pragma.
- **Ky** (`ky`): build on `shared/stage.ts` (`createStage`). Every request goes through the pretend server
  via Ky's own `fetch` option (`ky.extend({fetch: server.fetch})`) to an `https://*.example` URL; a guard
  rejects *.example requests that skip it. The wire picture and timeline read the server's events, so what
  travelled is always visible.
- **AntV L7** (`l7`): build on `shared/stage.ts` (`createStage`). Every example writes its whole
  `new Scene({ id: stage.container, logoVisible: false, map: new Map({...}) })` (the built-in Map from
  `@antv/l7-maps`: no tiles, no token) and `await stage.ready(scene)`, which frees the WebGL context on dispose.
  `vite.config.ts` aliases `@antv/l7-component` to its es build (its browser field is a UMD bundle with no
  exports).
- **Leafer UI** (`leafer-ui`): build on `shared/stage.ts` (`createStage`):
  `stage.own(new Leafer({ view: stage.view, … }))` (or `App`), which destroys it synchronously. Cards drive
  input with `stage.ghost(engine)` (the engine's own `interaction.pointerDown/Move/Up`, never DOM events) and
  have document key events off. Images come from `shared/images.ts`; `test/leafer-ui-offline.test.ts` fails any
  non-data: `url:`.
- **Leaflet 2** (`leaflet`, on `leaflet@2.0.0-beta.4`): build on `shared/stage.ts` (`createStage`),
  `stage.own(new LeafletMap(stage.box, …))`. Never a plain TileLayer/WMSTileLayer: `LocalTileLayer` and
  `LocalWMSTileLayer` send Leaflet's URLs (`https://tiles.example/…`, `wms.example`) to a pretend server that
  paints Natural Earth land; `test/leaflet-offline.test.ts` fails other URLs. Cards click through
  `shared/ghost.ts`.
- **MapLibre GL** (`maplibre-gl`): build on `shared/setup.ts`, which sets the bundled worker URL and gives
  `mapContainer(el, preview)` (the container needs its size before `new Map`). Maps draw on
  `shared/basemap.ts` `worldStyle()` (Natural Earth, no hosted tiles); terrain uses `shared/dem.ts`
  `syntheticDem()`, whose tiles come through `addProtocol`, which is page-wide: call its `release` on cleanup.
  No test of its own.
- **Marked** (`marked`): build on `shared/stage.ts` (`createStage`) and `shared/demo.ts`, whose cards type
  sample Markdown and re-render each step. Never `marked.use()` on the global: `new Marked()` per mount. HTML
  reaches the page through `doc.show()`/`putHtml()` (DOMPurify, offline images, inert links).
- **melonJS** (`melonjs`): every example is `export default melonExample(import.meta.url, async (stage) => {…})`
  (`shared/frame.ts`). The state manager, event bus, loader, input, audio and timers are module state, so each
  example runs in an iframe that imports its module again. Write `new Application(w, h, { ...stage.settings, … })`:
  it pins WebGL 2 with `failIfMajorPerformanceCaveat: false`. Art, maps and sound are made in code.
  `test/melonjs-offline.test.ts` fails requests, non-`data:` sources, an Application without `stage.settings`,
  `setFocusEvents`, window timers/rAF, and sound in an example without `audio: true`.
- **Mermaid** (`mermaid`): `test/mermaid-definitions.test.ts` runs `mermaid.parse()` on every definition an
  example renders (first state and every playground variant). It catches syntax, not layout. Live-config
  examples share `shared/controls.ts` (`liveDiagram`).
- **Monaco Editor** (`monaco-editor`): every example is
  `export default monacoExample(import.meta.url, async (stage) => {…})` (`shared/example.ts`, stage in
  `shared/stage.ts`) and writes its own `stage.own(monaco.editor.create(stage.pane(), {…}))`. `shared/setup.ts`
  sets the Vite workers and keeps the page on `vs-dark`. The theme, language registrations, providers,
  language-service defaults and global commands are one per window, so an example that touches them passes
  `{ frame: true }` and runs in an iframe (`src/stage/framed-example.ts`) with its own Monaco. Cards type with `stage.type`
  and open widgets with `editor.trigger`. `test/monaco-editor-offline.test.ts`: the common set (URLs other
  than `.example`), plus schema requests, unowned editors, models and window events, and window-wide calls in
  an unframed example.
- **Mosaic vgplot** (`mosaic-vgplot`): build on `shared/stage.ts` (`createStage`): `const { vg } = stage`, a
  `createAPIContext` on a coordinator and DuckDB connection of the mount's own; call it as `vg.plot(...)`,
  never destructured (the global coordinator throws). Cards drive interactors with `stage.ghost`;
  `test/mosaic-vgplot-offline.test.ts`.
- **Motion** (`motion`): the trap list is in `shared/ui.ts`. Clean up through `scopeMotion(el, …)` (effects
  and `frame` loops excepted); a reference example that runs `animateLayout` also calls `releaseLayout(el)`
  (`shared/release-layout.ts`) after `scope.cancel()`, which `test/motion-layout-release.test.ts` checks by
  counting nodes. Card gestures go through `shared/pointer.ts`, one page-wide queue, because drag/press/pinch
  listen on window; `animateView` runs in `shared/view.ts`'s iframe. Showcases: a scope keeps interrupted or
  stopped animations (and every fired `delay()`) until it ends, so the scope holds only gestures and
  observers, and every animation runs on a named slot of `shared/live.ts` (`live.slot(key).animate(…)`,
  `.layout(…)`), which stores one per key outside any scope; timers are `live.after` / `live.every`. Pass the piece's root to every `layout(root, …)`
  call, remove layout-animated elements only inside an update, and `live.kill()` releases the rest. Cards
  build no gestures and drive the piece's own actions. `test/motion-showcases.test.ts` fails
  `animate`/`animateLayout`/`delay` imports, `scroll()` without `container`, window-level `resize()` and
  unpaired frame loops.
- **navcat** (`navcat`, `navcat` 0.4.1 with `navcat/blocks` and `navcat/three`, three.js WebGL): build on
  `shared/stage.ts` (`createStage`), which owns the one `WebGLRenderer` and loses its context on dispose. Levels
  come from `shared/levels*.ts`; examples pass `level.meshes` to `getPositionsAndIndices` themselves. Query,
  crowd and filter examples generate with `navOptions({...})` (`shared/options.ts`, the README's quick-start
  values); generation examples write every option out. Show navcat/three helpers with
  `stage.show(create…Helper(...))` and swap them with `stage.drop`. Make query filters with
  `createDefaultQueryFilter()`: `DEFAULT_QUERY_FILTER` is shared by every card. `test/navcat-offline.test.ts`:
  the common set, plus three.js loaders, a renderer or WebGL context outside the stage, helpers outside
  `stage.show`/`stage.own`, writes to the shared filters, `innerHTML` and downloads outside a full-view button.
- **NiiVue** (`niivue`, `@niivue/niivue` 0.69, WebGL2): build on `shared/stage.ts` (`createStage`). Each
  example writes `const nv = stage.own(new Niivue({ ...stage.options, … }))` and
  `await nv.attachToCanvas(stage.canvas)`; `own` runs `nv.cleanup()` and loses the WebGL context, which
  `cleanup` alone keeps. Multi-viewer examples take canvases from `stage.canvases(n)`. The only real scan is the
  docs' MNI152 template (`shared/data.ts` `MNI152`); every other volume, mesh and tract is generated once per
  page as blob: files with a `name` (`shared/volumes.ts`, `phantoms.ts`, `meshes.ts`, `lowres.ts`).
  `addColormap` names are prefixed `nvg-` and `setGamma` is reset on dispose: both are page-wide.
  `test/niivue-offline.test.ts`: the common set, plus literal `url:` strings, a `new Niivue` outside
  `stage.own` or without `...stage.options`, saves outside a full-view button, and `registerLoader` (per
  instance: `nv.useLoader`). Check cards with `&keep=2`.
- **number-flow** (`number-flow`): build on `shared/stage.ts` (`createStage`), which holds no number-flow
  code: each example creates its own `<number-flow>` elements, sets their properties, appends them to
  `stage.root` and then calls `update()`. The element names and `NumberFlow.defaultProps` are page-wide: never
  assign `defaultProps`, and give any element you define from `number-flow/lite` a unique `nf-` name.
  `test/number-flow-offline.test.ts`: the common set, plus `defaultProps`, `customElements.define`, duplicate or
  non-`nf-` `define()` names, and an example that creates an element without importing the module that
  defines it.
- **Observable Plot** (`observable-plot`): build on `shared/plot.ts` (`mountPlot`, trap list) and load data
  with `shared/data.ts`, which bundles the docs' own `test/data` files as lazy text chunks, so cards never
  fetch. Each example writes its whole `Plot.plot` spec in its main.ts.
- **opentype.js** (`opentype-js`, `opentype.js` 2.0, Canvas 2D and SVG; no types shipped, so
  `shared/opentype.d.ts` declares them): build on `shared/stage.ts` (`createStage`): a DPR-scaled canvas, an
  `<svg>` with `{ svg: true }`, and a light pane with `{ paper: true }` for `drawPoints`/`drawMetrics`. Fonts are
  the opentype.js repo's own OFL/Apache test fonts, loaded with `opentype.parse(await fontFile('…'))`
  (`shared/fonts.ts`, one fetch per file per page). `Font.prototype.defaultRenderOptions` is one object for every font on the page: replace
  a font's copy, never write into it. A `FontFace` made from `toArrayBuffer()` is named `otjs-…` and deleted on
  dispose. `test/opentype-js-offline.test.ts`: the common set (fetches outside `shared/fonts.ts`), plus
  `load()`/`loadSync()`/`download()`, `innerHTML`, unrevoked blob: urls, writes into `defaultRenderOptions` or
  any prototype, a `FontFace` without `document.fonts.delete`, and downloads outside a full-view button.
- **Papa Parse** (`papaparse`): build on `shared/stage.ts` (`createStage`) and its views (`csvView`/`csvEditor`,
  `dataTable`, `flow`). Downloads go to `shared/fake-server.ts` (an XMLHttpRequest subclass answering
  https://data.example in memory); never with `worker`.
- **Paper.js** (`paper-js`): build on `shared/stage.ts` (`createStage`):
  `const scope = new paper.PaperScope(); scope.setup(stage.canvas); stage.own(scope);`. New items join the
  *active* scope, a page-wide variable: create them in timers, promises and DOM callbacks only through
  `stage.run/every/after/repeat` or `shared/controls.ts`. Mouse state is page-wide too, so cards drive input
  with `stage.ghost(scope.view)`, one gesture at a time. Showcases pass `fill: true`. Docs are pinned to the
  site's 0.17.0 commit (main describes 1.0). `test/paper-js-offline.test.ts` fails URLs and a `setup()`
  without `own()`.
- **Paper Shaders** (`paper-shaders`): every example writes `new ShaderMount(stage.box, frag, uniforms, attrs,
  speed, frame, stage.minPixelRatio, stage.maxPixelCount)` with *every* uniform the GLSL declares (a missing one
  reads as 0; `stage.own()` throws in dev naming it). Images come from `shared/images.ts`, painted in code;
  `test/paper-shaders-offline.test.ts` fails any URL.
- **party.js** (`party-js`): build on `shared/stage.ts` (`createStage`). Every effect is
  `stage.own(confetti(target, { canvas: stage.canvas, … }))` or `createEffect({ canvas: stage.canvas, … })`:
  without `canvas` it draws on a page-wide top-layer overlay. Point targets are page coordinates;
  `measureTarget(t, stage.canvas)` converts. Cards click and move through `stage.ghost`; image shapes use
  `shared/images.ts`. `test/party-js-offline.test.ts` fails URLs, a missing `canvas` and unowned effects.
- **Penrose** (`penrose`): build on `shared/playground.ts`; each main.ts writes its whole trio. Solves go
  through `shared/solver.ts`, one rAF loop with a frame budget, since `optimize()` blocks.
  `test/penrose-examples.test.ts` fails degenerate layouts (negative sizes, off canvas) for every card
  variation; `test/penrose-citations.test.ts` wants every Style function called to appear in a cited docs file.
- **Perspective** (`perspective`): examples share one Web Worker engine (`shared/setup.ts`), so a table left
  behind outlives its example. Clean up through `teardown(viewers, tables)` (`shared/setup.ts`: viewers, then
  tables in the order given) or, when the example also makes views, derived or joined tables, `scope()`
  (`shared/scope.ts`). `scope()` deletes last-created-first, so register each object as it is created: a table
  can't be deleted while a view reads it, nor a view while a derived table reads it. An example that builds
  derived tables through the viewer gets its own worker and terminates it.
- **Phaser** (`phaser`, `phaser` 4.2.1, WebGL): every game is `stage.own(new Phaser.Game({ ...stage.config, … }))`
  on `shared/stage.ts` (`createStage`). `stage.own` destroys the game at once (`Game.destroy` only flags it for
  the next step) and loses its WebGL context, which Phaser never does. The config pins WebGL, FIT scaling at
  800×600 into `stage.root`, no audio unless `sound: true` and `input.keyboard.target: stage.root`; a `scale`
  or `input` key spreads the stage's first. Textures are drawn in code. Cards drive pointer handlers with `stage.ghost(game)`.
  `test/phaser-offline.test.ts`: the common set, plus asset file names, games outside `stage.own` or without
  the config spread, `game.destroy`, `innerHTML`, sound without `sound: true` on the stage (silent card) or
  `audio: true` in meta (no card), and `GameObjectFactory`/`GameObjectCreator.register` without `remove`,
  `PluginCache` registration or writes into `Phaser.*`. Showcases (small complete games) use `createStage(el, ctx, { fill: true })` and build on
  `shared/game/` (CSS-pixel view and HUD cameras, Inter text, a touch `Stick`, the attract/play/over
  `createFlow`, bests for human runs only, normal maps from height canvases), which the offline test holds to
  the examples' cleanup rules.
- **Pizzicato** (`pizzicato`): build on `shared/stage.ts` (`pzStage`, trap list). Cards render silently by
  pointing the page-wide `Pizzicato.context` at an OfflineAudioContext (`render.ts`); timed steps go through
  `at()`, never timers. `vite.config.ts` resolves `pizzicato` to `shared/entry.ts`, which undoes the library's
  page-wide `AudioNode.connect` patch.
- **PlayCanvas** (`playcanvas`): build on `shared/stage.ts`, which frees the WebGL context on dispose and stops
  the frame loop if `app.destroy()` throws. Destroy an example's own textures, meshes and targets before
  `stage.dispose()`, never after. Build every entity as `new pc.Entity(name, app)` (helpers: `appOf(parent)`):
  the default app is whichever card ticked last (`test/playcanvas-entity-app.test.ts`). Physics awaits
  `loadAmmo()` (sync-ammo, global `Ammo`). An error thrown every frame floods the dev server's terminal and
  stalls it.
- **Plotly.js** (`plotly-js`): build on `shared/stage.ts` (`createStage`); every example writes its whole
  `Plotly.newPlot(stage.div, data, {template: stage.template, …}, stage.config)` call. Data comes from
  `shared/data.ts` (the docs' plotly/datasets files, bundled); geo maps `await loadGeoAssets()`; tile maps use
  `shared/tiles.ts` (`darkMapStyle`, `landLayers`) and never draw map text (no glyphs offline).
  `test/plotly-js-offline.test.ts` fails what Plotly.js would request by itself: a geo trace or layout drawn
  before `loadGeoAssets()` is awaited, a map whose style is not an inline `darkMapStyle()`, a map marker symbol
  other than `circle` (Maki icons come from a CDN), and a draw without `stage.config` ("Share chart…" uploads).
- **postprocessing** (`postprocessing`): build on `shared/stage.ts` (`createStage`). Each main.ts builds its own
  `stage.own(new EffectComposer(...))`.
- **Pretext** (`pretext`, `@chenglou/pretext` 1.0.0): `setLocale` and `clearCache` are page-wide. A showcase
  that calls `setLocale(x)` calls `setLocale()` on cleanup (`test/pretext-offline.test.ts` checks it, and that
  showcases make no requests). Showcases load fonts through `shared/fonts.ts` (`loadFonts()`, family names
  `SANS` / `SERIF`, which clears Pretext's cache once after loading) before preparing text. Pure layout modules
  are tested under `test/pretext-stub.ts`, the README's "outside a browser" `OffscreenCanvas`.
- **Pts** (`pts`): build on `shared/stage.ts` (`createStage`, `stage.pane()` per space). Each example writes
  its own `stage.own(new CanvasSpace(stage.pane()).setup({...}))` (or `SVGSpace` on `stage.pane({ svg: true })`);
  `stage.own` calls `space.dispose()`. Sketches that read the pointer get it from `shared/ghost.ts`, which steps aside for the reader's own
  pointer. `Num.seed`
  is page-wide. `test/pts-offline.test.ts`: the common set, plus non-`data:`/`blob:` loads, spaces outside
  `stage.own`, `quickStart`/`namespace`, `UI.registerShape`, recorders, and Sound use without `audio: true` in
  meta. Showcases use `createStage(el, ctx, { fill: true })` (root fills the mount element, no caption or bar,
  the piece's own overlay controls on `stage.root`).
- **Quickdraw** (`quickdraw`, `@quickdrawjs/core`): build on `shared/stage.ts` (`createStage`, `stage.pane()`
  per board). Each example writes its own `createQuickdraw({...})` inside `stage.own(...)`, with
  `hideUi: stage.preview`. Cards drive the real tools with `shared/ghost.ts`, which keeps scripted presses from
  focusing the board. `test/quickdraw-offline.test.ts`: the common set, plus boards outside `stage.own`,
  unclosed BroadcastChannels, unrevoked object URLs, clipboard calls and un-namespaced or card-side
  `localStorage` writes.
- **raylib** (`raylib`, C, not on npm; pattern.md § A package not on npm): each example is `main.c` built into
  `build/` and run by `shared/stage.ts` in an iframe (raylib's web shell); cards pass `--preview` in argv.
  `test/raylib-builds.test.ts` fails a build older than its C; `test/raylib-offline.test.ts` keeps examples off
  files and the network.
- **Shiki** (`shiki`, `shiki` 4.6.1 and its `@shikijs/*` companions): build on `shared/stage.ts`
  (`createStage`) and put Shiki's HTML on the page with `stage.show(target, html)` (DOMPurify, never
  innerHTML). The `codeToHtml`/`codeToTokens` shorthands share one page-wide highlighter: use them with bundled
  names only, never dispose it or load custom themes and grammars into it; a highlighter an example creates is
  `stage.own(await createHighlighter(…))`. Monaco examples are
  `export default shikiMonacoExample(import.meta.url, …)` (`shared/monaco-example.ts`), each in its own iframe,
  because `shikiToMonaco` patches `monaco.editor` for the whole window. `test/shiki-offline.test.ts`: the common
  set, plus innerHTML, highlighters outside `stage.own`, writes to the shorthand singleton and unframed Monaco
  use.
- **Sigma.js** (`sigma`, `sigma` 4 with `graphology` and the `@sigma/*` companions): no shared stage, trap list
  or test of its own. Each example makes its own `.stage` div, sized in its `style.css` (480px, or 100% under
  `.sc-example-card &`), because Sigma throws on a container with no width or height. It calls
  `new Sigma(graph, container, …)` on that div, and cleanup clears its timers, kills any layout
  (`layout.kill()`), then calls `renderer.kill()`, which frees the WebGL context and empties the container, so
  controls go outside it, in `shared/controls.ts`'s `controlRow(el)`. An example that rebuilds its renderer kills
  the old one first. Data is generated, never fetched: by a graph builder in `shared/` (`*-graph.ts`, `dataset.ts`)
  or by the example's own `data.ts`, drawing its numbers from `seeded` (`@/random.ts`).
- **Sortable.js** (`sortablejs`): the trap list is in `shared/lifecycle.ts`. One drag per page lives in module
  state: cards script touch drags through `shared/drive.ts` (one page-wide queue) and tear down with
  `release()`, since `destroy()` ends any drag on the page. Plugins mount once per page (`mountOnce`).
- **Spark** (`spark`): examples must not fetch in cards: the only captured splat is the docs' `butterfly.spz`,
  loaded in full views, with `pushButterfly` as the card stand-in (`shared/`). Spark (WebGL) imports the
  `Pass.js` addon and so gets `three/webgpu` (see Three.js); it works because both builds share
  `three.core.js` (`test/spark-stage-dispose.test.ts` covers the stage).
- **Swiper** (`swiper`): build on `shared/stage.ts` (`createStage`), which holds no Swiper code: each example
  writes its own markup with `h()` (`shared/dom.ts`), its own `stage.own(new Swiper(el, { modules: [...] }))`
  and its own `swiper/css/*` imports. Pictures are painted in code (`shared/art.ts`); cards drag and tap through
  `shared/ghost.ts`. Hash Navigation and History rewrite the URL the gallery routes on, so they run in
  `shared/frame.ts`'s iframe with the UMD build. `test/swiper-offline.test.ts`: the common set, plus non-`data:`
  image sources, `injectStylesUrls`, `new Swiper` outside `stage.own`, and HashNavigation, History,
  `swiper/bundle` or URL writes outside the frame.
- **TanStack Charts** (`tanstack-charts`): build on `shared/stage.ts` (`createStage`) and mount with
  `stage.own(mountChart(stage.box, …))`. Cards fake input with `stage.ghost()` on the container; package.json
  overrides charts' d3-selection so `zoomX` works.
- **Tegaki** (`tegaki`): build on `shared/stage.ts` (`createStage`, `stage.pane()` per writing area). Each
  example writes its own `stage.own(new TegakiEngine(stage.pane(), { text, font, time, plugins }))`;
  `<tegaki-renderer>` elements go in a pane after `registerTegakiElement()`. The shaper registry is page-wide:
  `shared/setup.ts` registers harfbuzz once and no example calls `registerShaper` (opt out with
  `shaper: false`). Fonts are the `tegaki/fonts/*` bundles, served by the app; import the CJK ones (klee-one,
  lxgw-wenkai) only where needed. `test/tegaki-offline.test.ts`: the common set, plus unowned engines,
  `registerShaper`, `customElements.define`, and `createPlugin` names that repeat or shadow a built-in.
- **textmode.js** (`textmode-js`, with the `textmode.filters.js`, `textmode.figlet.js` and `textmode.export.js` add-ons): build on
  `shared/stage.ts` (`createStage`). Every sketch is `stage.own(textmode.create({ ...stage.size, fontSize:
  stage.fontSize(px), … }))`, which moves its body-appended canvas into the pane and destroys it (loop,
  listeners, WebGL context) on cleanup. Key listeners are on `window`, so every mounted card hears every
  key; cards drive the mouse with `stage.ghost(t)`. Images, video and FIGfonts are made in code.
  `test/textmode-js-offline.test.ts` fails URLs, non-`data:` loader paths, unowned sketches and bare
  rAF/timers. Showcases use `createStage(el, ctx, { fill: true })`, `stage.pointer` (mouse and touch as one
  stream: a touch never reaches textmode's mouse events) and key listeners on `stage.root`;
  `test/textmode-js-showcases.test.ts` guards them. Export examples build on `shared/export-kit.ts`, which
  hides the panel the export plugin adds to `document.body`; a card shows `to…Blob()` output and never saves.
- **Three.js** (`three-js`): `scripts/vite/three-addons.ts` resolves the bare `three` imported by three's
  addons to `three/webgpu`, so the gallery keeps one core, unless the addon file imports names `three/webgpu`
  lacks (WebGL-only addons such as `UnrealBloomPass`, `LineMaterial`).
- **Tippy.js** (`tippy-js`): build on `shared/stage.ts` (`createStage`). Cards drive tips with `stage.ghost`,
  which sends events to the element only, never to the document (other cards' tips listen there). Pass
  elements, never selector strings, and `appendTo: stage.root`.
- **Tone.js** (`tone-js`): build on `shared/stage.ts` (`toneStage`, trap list). One spec runs live in the full
  view and through a queued `Tone.Offline` render in cards, which stay silent and animate the rendered
  waveform; `shared/samples.ts` renders stand-in recordings, so nothing fetches. Showcases draw their own
  scene instead: cards through `shared/replay.ts` (`renderPreview`: the scripted performance rendered
  offline, its cues and ears replayed), the full view through `shared/live.ts` (`openLive`) and
  `shared/ears.ts` (`liveEars`, `bands`).
- **tsl-textures** (`tsl-textures`): build on `shared/stage.ts` (`createStage`) with `params()` (every parameter
  a uniform, the docs' snapshots as presets) and `model()`/`lineup()`. `scripts/vite/three-addons.ts` maps the
  library's bare `three` to `three/webgpu`, as it does for three's addons (see Three.js).
  `shared/tsl-textures.d.ts` types each texture from its src `defaults`, and
  `test/tsl-textures-types.test.ts` fails when a bump changes them.
- **tsParticles** (`tsparticles`, `@tsparticles/engine` 4.6, Canvas 2D): build on `shared/stage.ts`
  (`await createStage`). The page has one engine, `tsParticles`, and it closes registration on its first load,
  so `shared/engine.ts` registers `@tsparticles/all`, all 22 presets, eight palettes and the confetti,
  fireworks, ribbons and particles bundles once, before any example loads. An example that registers its own
  shape, preset, palette, easing or plugin does it on `freshEngine()` (`shared/fresh-engine.ts`). Every load is
  `stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, … } }))`, with
  `interactivity.detectsOn: 'canvas'`. Cards drive hover and click modes with `stage.ghost`.
  `test/tsparticles-offline.test.ts`: the common set, plus non-`data:`/`blob:` image sources, loads without
  `element`, `fullScreen: false` or `stage.own`, missing or `'window'` `detectsOn`, registration on the page
  engine, the bundles' direct calls, `sounds` and `innerHTML`.
- **Univer** (`univer`, `@univerjs/presets` and the Apache `@univerjs/preset-*` packages; Pro
  `@univerjs-pro/*` stays out): every example is `export default univerExample(import.meta.url, async (stage) => {…})`
  (`shared/example.ts`, stage in `shared/stage.ts`) and writes its own `stage.own(createUniver({…}))` with
  `darkMode: true`, `container: stage.pane()` and `disableAutoFocus: true` in the core preset. `shared/setup.ts`
  injects every preset's CSS once, minus its page-wide scrollbar reset. Dark mode (a class on `<html>`) and the
  theme (CSS variables on `:root`) are page-wide, so light mode, `theme`, `setTheme` and `toggleDarkMode` run
  with `{ frame: true }` in an iframe (`src/stage/framed-example.ts`). UI calls wait for `stage.rendered(univerAPI)`.
  `test/univer-offline.test.ts`: the common set (URLs other than example.com link targets), plus Workers, Pro
  imports, Univer CSS imports, unowned instances, light or themed instances outside a frame, and presets
  without disableAutoFocus.
- **VChart** (`vchart`): the trap list is in `shared/chart.ts`; inputs work as in ECharts. Never call
  `VChart.ThemeManager.setCurrentTheme` (it restyles every card); register themes, maps and functions under
  unique prefixed names (`showcase-…`, `vchart-…`), and leave them.
- **Vega** (`vega`): build on `shared/stage.ts` (`createStage`); every example writes its whole spec and calls
  `stage.render(spec)` (dark config, offline loader for the docs' `data/*` files) or builds
  `new vega.View(vega.parse(spec, stage.config), {...stage.options})` and `stage.adopt`s it. Cards fake input
  with `stage.ghost(view)` (canvas renderer). The mount test (`test/vega-mount.ts`, in four shards) fails on any
  Vega warning.
- **VFX-JS** (`vfx-js`): build on `shared/stage.ts` (`createStage`). Every `new VFX()` spreads `stage.vfxOpts`
  and goes through `stage.own()`, which clips its window-sized canvas to the stage and frees the WebGL context.
  Cards scroll-reveal through `shared/scroll-sim.ts` and fake the mouse with `shared/pointer.ts`.
- **Vizzu** (`vizzu`): build on `shared/stage.ts` (`createStage`). Every chart is
  `stage.own(new Vizzu(stage.element, { style: darkStyle }))`; steps run through `stage.story()`. tsconfig
  `paths` maps `vizzu` to the type-only `shared/vizzu-types.d.ts`, because the library's own shorthand
  `animate()` types never apply.
- **VStory** (`vstory`): build on `shared/stage.ts` (`createStage`). Loop each story with
  `stage.play(player)`, which builds a fresh Story and Player from a copy of the DSL every loop (a replayed
  story keeps the last run's state), so read `stage.current()`, not a held `player`. Pictures come from
  `shared/images.ts` (`test/vstory-offline.test.ts`).
- **wavesurfer.js** (`wavesurfer`): build on `shared/stage.ts` (`createStage`, `stage.pane()` per instance).
  Each example writes its own `stage.own(WaveSurfer.create({ container: stage.pane(), url: stage.audio('<sample>'), … }))`
  and its plugins. Audio is synthesized in `shared/samples.ts` and handed over as blob: URLs; cards animate
  with `stage.drift(ws)` (`setTime`, no playback) and `stage.own` mutes them. Pointer-driven cards use
  `shared/ghost.ts` on `ws.getWrapper()` or `region.element` (shadow DOM, composed events).
  `test/wavesurfer-offline.test.ts`: the common set, plus literal `url`/`load` sources, unowned instances,
  `autoplay: true`, unclosed AudioContexts and microphone calls a card could reach.
- **Wretch** (`wretch`): build on `shared/stage.ts` (`createStage`) and `shared/server.ts`, an in-memory server
  each chain reaches through `.fetchPolyfill(server.fetch)`, so nothing touches the network. Show the traffic
  with `wire` (requests flying), `timeline` (timing), `envelope` (what was sent), `chips`.
- **Zdog** (`zdog`): build on `shared/stage.ts` (`createStage`), which sizes the canvas or svg before the
  example's own `new Zdog.Illustration({ element: stage.element })` reads it. Docs are the zzz.dog source
  (`metafizzy/zdog-docs`); its `demos/` folder stays out.
- **Zephyr3D** (`zephyr3d`): build on `shared/frame.ts` (`zephyrExample(import.meta.url, run)`). The engine
  allows one `Application` per page and never disposes it, so each example runs in an iframe that re-imports
  its own module; write `new Application({ backend: backendWebGL2, canvas: stage.canvas, … })` as the docs do.
  Assets go through a MemoryFS (`shared/vfs.ts`, `textures.ts`, models from `shared/gltf/`); physics passes
  `wasmUrl` from `shared/physics.ts`. Load-time globals use the frame's `globals`.
  `test/zephyr3d-gltf.test.ts` checks the glTF models built in code. Check cards with `--keep 1`.
- **Zod** (`zod`): build on `shared/stage.ts` (`createStage`) with `checkpoint`, `sampleRows`/`schemaTour`,
  `valueView`. `z.config()` is page-wide and messages are built lazily: call it inside `error-config.ts`
  `keepConfig()` and read issues with `settle()`. Use `z.registry()` per mount, never ids on
  `z.globalRegistry`.
