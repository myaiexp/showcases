# Giro3D traps (@giro3d/giro3d 3.0.0, three 0.187)

Read before building an example. Add to it when you hit a new one, newest last.

- **Giro3D 3.0.0 asks for three `^0.180.0`; the repo has 0.187.** pnpm warns and links the root
  three. Maps, layers, hillshade, light-based shading and shadows on flat maps, Globe and Atmosphere
  were checked working on 0.187. Note anything else that breaks here rather than working round it.
- **Light-based shading on a Globe ignores DirectionalLights** on 0.187: only the AmbientLight
  reaches it, with or without an elevation layer, so the globe stays dark. Flat Maps shade fine.
  Globes here run unlit (the default `lighting` off) and show the sun through
  `Atmosphere.setSunPosition`.
- **`Instance.dispose()` never frees the WebGL context** (it calls `renderer.dispose()`). The stage
  does `forceContextLoss()` after it, so always `stage.own(new Instance(...))`.
- **Giro3D renders only when notified.** Anything you change outside Giro3D's own setters (a three.js
  object's position, a light, a uniform) needs `instance.notifyChange()`; an animation goes in
  `stage.tick(instance, fn)`, which notifies every frame.
- **`Instance` wants an empty `<div>`** (`stage.root`). Put overlays in `stage.box` or as siblings,
  never inside `stage.root` before the instance exists.
- **Cards make no requests**: no WMS/WMTS/TMS/vector-tile URLs, no `fetch`. Terrain is
  `HeightFunctionSource` (`shared/terrain.ts`, a custom `ImageSource`), imagery a canvas through
  `StaticImageSource` (`shared/imagery.ts`, `shared/world.ts`). In-memory GeoJSON goes through
  `StaticFeatureSource` or OpenLayers features in a `VectorSource`.
- **caxi's Chrome has no WebGL unless started with SwiftShader**:
  `CHROME_DEVTOOLS_AXI_CHROME_ARGS='--enable-unsafe-swiftshader --use-angle=swiftshader'` (with a
  `CHROME_DEVTOOLS_AXI_SESSION` name) before `caxi open`. `laxi screenshot '<url>' out.png --script 'wait 8000'`
  has WebGL as it is and suits full views (`/#/giro3d/<slug>`); the first call after an edit can time
  out while Vite reloads, so run it twice.
- **Integer point attributes need `gpuType = IntType`.** A scalar or classification attribute built as a plain `Uint8/Uint16BufferAttribute` makes the point shader fail (`Vertex shader input type does not match`, nothing drawn); set `attribute.gpuType = IntType` as Giro3D's own point sources do.
- **Classification and colour-layer point modes render nothing under the VPS's SwiftShader** (the point shader fails to link with an empty log; colour, elevation and scalar modes work). The classification palette is a 256-entry uniform array (`ASPRS_CLASSIFICATIONS`), likely past SwiftShader's uniform limit. Unverifiable here, so the gallery has no examples of these modes.
- **`VideoSource` fed by a `canvas.captureStream()` `<video>` froze the page under SwiftShader**: every video frame calls `source.update()`, which repaints the layer, and the page never became responsive (blank full view). Not shipped, unverified on a real GPU.
- **`ViewshedMode.Omnidirectional` (CubeCamera, half-float cube target) blanks the whole canvas under caxi's SwiftShader**; the Frustum mode works. No example uses the omnidirectional mode.
- **A light-based Map that receives shadows but has no shadow-casting light throws** (`Cannot read properties of undefined (reading 'direction')` every frame). Without `castShadow` lights, set `castShadow: false, receiveShadow: false` on the `Map`.
- **An elevation layer's `ColorMap` sits under the colour layers**: an opaque `ColorLayer` hides it, and `ColorMap` opacities then fade out to the map background. Give the colour layer an `opacity` or leave it out.
- **`ImageSource.update()` on a timer starves SwiftShader**: each call repaints the layer's tiles, so below about 2 s (at `resolutionFactor` 1/4) the page never finishes a frame in headless Chrome. A real GPU copes.
- **`StaticImageSource` over a `CanvasTexture` reads the canvas the right way up with `flipY: false`**, the opposite of its default for a canvas element.
- **Viewshed colours given as a CSS string come out black**: `visibleColor`/`occludedColor` as a `ColorRepresentation` are read in 0..1 but the shader expects 0..255, so pass a `Vector4(r, g, b, alpha)` in 0..255 like the defaults `Vector4(51, 255, 51, 0.5)`.
- **Several live Instances on one page log a stray `Cannot read properties of undefined (reading 'direction' / 'shadowIntensity')`** (one to three per card, on cards next to a light-based one, even cards with no lights). A single light-based card mounting and unmounting alone logs nothing, and every card keeps rendering. Unexplained; likely uniforms shared between instances' materials.
