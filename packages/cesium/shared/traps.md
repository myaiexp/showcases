# CesiumJS traps (cesium 1.147.0)

Found while building this gallery. Add to it when you hit a new one.

## Stage, widget and teardown

- Every example is `const stage = createStage(el, ctx, { height? })`, then its own
  `stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, … }))`
  (or `new Viewer(…)` for the widget examples), and `return () => stage.dispose()`.
- `stage.own()` caps a card at 24 fps, switches off camera input in cards, and on dispose calls
  `destroy()` and then loses the WebGL context, which `destroy()` keeps. Call it right after construction.
- `CesiumWidget` already has `entities`, `dataSources`, `clock`, `trackedEntity`, `camera`, `scene` and
  `imageryLayers`. Use `Viewer` only where its widgets (timeline, animation, info box, selection
  indicator, home button, scene mode picker, flyTo/zoomTo) are the subject.
- Cesium draws every frame by default. `stage.loop()` is for per-frame camera moves; the scene itself
  animates through `clock.shouldAnimate` (`shouldAnimate: true` in the widget options).
- An exception in the render loop stops it and shows Cesium's error panel; the card still reports OK.
  Check the screenshot, not only the label.

## Offline (test/cesium-offline.test.ts)

- The default `baseLayer` is Bing imagery through Cesium ion. Every widget passes `baseLayer:
  naturalEarth()` (shared/setup.ts: the OfflineGuide's Natural Earth II from the package) or `false`.
  `Viewer` also needs `baseLayerPicker: false` and `geocoder: false`.
- No ion, Bing, OSM, ArcGIS, Google or Mapbox providers, no `createWorldTerrainAsync`,
  `createOsmBuildingsAsync` or `fromIonAssetId`, no http(s) URL literals, no `fetch`.
- Cesium's own assets (`Assets/Textures/...`, the sky box, `maki` icons, `waterNormals.jpg`) go
  through `buildModuleUrl('Assets/…')`, never a literal path.
- Images handed to Cesium (billboards, material images, particle images, single-tile imagery) are
  canvases or data: URLs painted in code.
- Terrain is computed: `CustomHeightmapTerrainProvider({ width, height, callback(x, y, level) })`. The
  callback returns heights row-major from the tile's north edge; get the tile's extent with
  `provider.tilingScheme.tileXYToRectangle(x, y, level)` (radians).
- `CustomHeightmapTerrainProvider` makes no vertex normals, so `enableLighting` cannot shade its relief:
  under flat Natural Earth imagery a mountain is invisible except on the horizon. Colour computed
  terrain by height (`createElevationBandMaterial`, or an ElevationRamp/Contour globe material).
- Models come from `shared/models.ts` as data: URLs: `airplane()`, `windTurbine()` (animation
  `rotor-spin`), `tower(h)`, `sphere()`, `crate()`. They face +X with Y up, which is the nose direction
  `VelocityOrientationProperty` and `Transforms.headingPitchRollQuaternion` use.

## Geometry

- Extruded GeoJSON country polygons (world-atlas) made a worker throw "All attribute lists must have
  the same number of attributes" and stopped rendering. `scene3DOnly: true` fixes it (no 2D copies of
  the geometry); style polygons before `dataSources.add()`. Leave Antarctica out of extrusions: a
  polar polygon extruded hundreds of km is a huge mesh.

## Docs references

- 1.146 moved the math and time classes (Cartesian3, Matrix4, Color, JulianDate, Clock, Rectangle,
  Transforms, the geometries…) into `@cesium/core`. Their JSDoc is in `repo/packages/core/Source/*.js`;
  `repo/packages/engine/Source/Core/Deprecated/` only forwards. Cite the core file. `cesium` still
  exports them all. Not everything moved: `Transforms` and `CustomHeightmapTerrainProvider` are in
  `engine/Source/Core`. Check `docs/MANIFEST.json` before citing.
- Engine classes: `repo/packages/engine/Source/{Core,Scene,DataSources,Widget}/`; Viewer and the
  widgets: `repo/packages/widgets/Source/`. Guides: `repo/Documentation/{CustomShaderGuide,FabricGuide,OfflineGuide}/README.md`.

## Typings

- `buildModuleUrl.setBaseUrl` exists but is missing from the typings; setup.ts sets the
  `CESIUM_BASE_URL` global instead.
- Entity options take plain values where the class fields are `Property` (`viewFrom`,
  `orientation`): pass them in `entities.add({...})` rather than assigning to the field.

## Running it

- The dev server's first load of Cesium takes ~25 s (dependency transform); later loads are fast.
- Under the VPS's SwiftShader every card is CPU-rendered: keep particle counts, polygon counts and
  post-process stacks small in cards. caxi's Chrome is capped at 1.2 GB and one Cesium card costs
  roughly 0.5–1 GB there, so check cards two at a time; `stage.own()` already drops MSAA and shrinks
  the terrain tile cache in cards.
- When `caxi open` times out on a cards page, `caxi pages` then `caxi selectpage <id>` reattaches.
