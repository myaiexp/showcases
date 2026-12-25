# A-Frame 1.8.0 traps

Found while building this gallery. Read before building an example; add to it.

## The page

- **Every example runs in its own iframe** through `aframeExample(import.meta.url, { setup, scene, run })`
  (`frame.ts`). A-Frame's custom elements, component/system/shader/primitive registries and
  several `window` listeners are page-wide and never undone (a detached `<a-scene>` stays alive
  through an anonymous resize listener), so sharing the gallery page is not an option. The iframe
  re-imports the example's module, so the example's code runs in the iframe's realm: `document`,
  `window`, `setTimeout`, `requestAnimationFrame` in `setup`/`scene`/`run` are the iframe's and die
  with it. Never import aframe from an example: `setup(AFRAME)` gets the iframe's copy.
- **Order** is the docs' order: `setup(AFRAME)` registers components, systems, shaders,
  primitives and geometries (a `<script>` in `<head>`), then the `scene` markup is attached,
  then `run(stage)` runs after the scene's `loaded` event.
- **A registered system starts in every scene**, and component names are global: with one
  example per iframe this is harmless, but never register the same name twice in one example.
- **Controls live in the gallery page.** `stage.bar` belongs to the parent document; build inputs
  with `shared/controls.ts`, which uses `bar.ownerDocument`. Their handlers can still call into the
  scene (`q(stage, '#box')`).
- **Cards** (`stage.preview`): the host adds `xr-mode-ui="enabled: false"`, `loading-screen="enabled: false"`,
  `device-orientation-permission-ui="enabled: false"` and `keyboard-shortcuts="enterVR: false"` to the
  `<a-scene>` unless the markup sets them, and devicePixelRatio is 1. A card has no pointer: keep it alive
  with the `animation` component, `sway(stage)` (turns the camera through look-controls), `ghost(stage)`
  (a pretend mouse on the canvas, for `cursor="rayOrigin: mouse"`), `tour(stage, spots, …)` (that mouse
  gliding round a list of spots and clicking those not marked `'hover'`), `runSteps(stage, steps, { ms })` for a list of labelled
  steps, one included (`steps.ts`, which also builds the full view's buttons), `cycleValues(stage, label, values, apply, { ms })`
  for a list of values (same file, a select in the full view; show `values[0]` yourself, the card goes on from the
  second), `flip(stage, label, initial, apply, { ms })` for one thing switched on and off (same file, a checkbox in
  the full view; show `initial` yourself, the card's first beat shows the opposite), `holdKey(stage, first, pick, { ms })`
  (a pretend keyboard, for `wasd-controls`), or `stage.every(ms, fn)`, whose `i` counts from 1: with the starting state
  first in the list, `list[i % list.length]` changes on the first beat.
- **look-controls owns the camera's rotation**: it rewrites `object3D.rotation` every tick from its own
  yaw/pitch objects, so a `rotation` attribute on a camera with look-controls is ignored. Turn a card's
  camera with `sway`, or give the camera `look-controls="enabled: false"` (or none) and set its rotation.
- **Ctrl+Alt+I** (the inspector, loaded from unpkg) is blocked by the host. Do not build an inspector example.

## Network

- **Nothing fetches.** `AFRAME_CDN_ROOT` points at `https://cdn.aframe.example/` (`net.ts`), which
  serves only the text fonts (`fonts.ts`); any other remote URL throws `OfflineError`. Images come from
  `shared/images.ts` (data: URLs painted in code), models from `shared/gltf/` and `shared/models.ts`
  (blob: URLs), sounds from code. Controller and hand models live on the CDN, so controller components
  render nothing outside a headset here.
- **Fonts are stand-ins**: every stock font name works (`roboto` default, `dejavu`, `exo2bold`, `monoid`, …)
  and draws with Inter or the system monospace, so glyph shapes and widths differ from the real fonts.
- **Headless Chrome (SwiftShader) draws hairlines inside thin `roboto` (msdf) glyphs** where the shader
  divides by fwidth = 0. Real GPUs do not; the sdf fonts (all the others) are clean everywhere.
- **Headless Chrome (SwiftShader) draws the ground as vertical stripes over everything** when the camera is
  level and exactly above the centre of a cylinder or circle (the default camera at 0 1.6 0): that vertex
  projects with w = 0. Nudge the camera (`object3D.position.z = 0.05`) before judging a screenshot.

## Docs vs 1.8.0

- **`a-link.md` lists a `src` attribute; 1.8.0 maps `image`** (`<a-link image="#thumb">`).
- **`stateremoved` passes the state name itself as `evt.detail`**; `entity.md` reads `evt.detail.state`, which is undefined.
- **`scene.behaviors` is an object, not an array** as `scene.md` says: `{ [component name]: { tick: { array }, tock: { array } } }`.
- **`extendDeep` copies nested objects by reference** when the target lacks the key (deep-assign). Call
  `getMeshMixin()` once per `registerPrimitive`: two primitives built from one mixin share `defaultComponents`
  and `mappings`, and the last registration's defaults win for both.
- **A primitive applies a mapped attribute (`sides`, `color`) after `setAttribute` returns**: a
  MutationObserver delivers it in a microtask. To read the component's new data, use `queueMicrotask(read)`.
  Component attributes (`setAttribute('material', …)`) and `mixin` apply at once.
- **`removeObject3D` deletes the key from `object3DMap`**; the docs say it sets it to null.
- **`setObject3D` and `removeObject3D` do not dispose** what they replace or remove. For an object the example made
  itself, call `disposeObject3D(el.getObject3D(name))` (`dispose.ts`) first, in `update` and in `remove`.
  `test/aframe-dispose.test.ts` checks every example that calls either.
- **`developing-with-threejs.md` uses `Matrix4.getInverse` and `applyMatrix`**, both gone from three.js: use
  `.copy(m).invert()` and `applyMatrix4`.

## Assets and models

- **`<a-asset-item>` reads text unless the URL ends in `.glb`** (a-assets.js `inferResponseType`): a GLB
  from `models.ts` is a blob: URL, so give it `response-type="arraybuffer"`. Inline `gltf-model="url(…)"`
  needs nothing.
- **Requests for one URL are merged while the first is pending, and all get its response type** (three's
  FileLoader). A text item on a model's URL hands the glTF loader a string, and only `model-error` tells: call
  `glb.toy()` once per item. `test/aframe-assets.test.ts` checks every example for both mistakes.
- **THREE.Cache never keeps a blob: URL** (`Cache.add` and `Cache.get` return early): use `dataUrl()`
  (`@/assets/data-url.ts`) where the cache matters.
- **glTF animations need aframe-extras' animation-mixer** (`gltf-model.md`), which is not installed.

## Typing

- In `run`, look entities up with `q(stage, '#box')` and `qa(stage, '.hit')` (`shared/dom.ts`): `q` throws,
  naming the selector, when nothing matches. `test/aframe-lookups.test.ts` fails a direct
  `stage.scene.querySelector`. An example teaching the DOM call writes `document.querySelector`, which
  needs the type: `document.querySelector<Entity>('#box')`.
- Under `noUncheckedIndexedAccess`, `el.components.foo` needs a `!`.

## Found building Components

- **`AFRAME.ANIME` is anime v3**: only the easings in `animation.md`'s table exist; an unknown name
  (`easeOutBounce`) throws `A.easing is not a function` every frame.
- **An animation without `from` starts at the current value every time it starts**: on each `startEvents` event and
  on each change of its data (a slider on `to` or `dur`). A second run to the same `to` stands still, and a loop's
  range shrinks. Set `from` on any animation that runs more than once, unless it should carry on from where the
  entity is, as a hover's return does. `test/aframe-start-events.test.ts` checks the events,
  `test/aframe-animation-updates.test.ts` the data changes.
- **An animation of `position`, `rotation` or `scale` writes `object3D`, not component data**: the attribute text never
  follows it, not with `debug` on the scene nor after `flushToDOM()`, and `componentchanged` never fires for it. Move
  the entity with `setAttribute` (in a `tick`) where the attribute or the event matters
  (`test/aframe-component-changed.test.ts`).
- **The default lights do not come back** when the page's last light is removed: the scene goes dark. Call
  `restoreDefaultLights` (`lights.ts`) after removing it. `test/aframe-switch-effects.test.ts` checks both of
  these, `test/aframe-default-lights.test.ts` the other examples that remove their last light.
- **`shadowMapWidth` and `shadowMapHeight` do not resize a shadow map that has rendered**: A-Frame sets only
  `shadow.mapSize`, and three.js sizes `shadow.map` once, so shadows land in the wrong place or are cut off. After
  setting them, call `shadow.dispose()` and set `shadow.map = null` on the light (`el.getObject3D('light').shadow`).
  `test/aframe-shadow-map.test.ts` checks the example that does it.
- **`shadowCameraVisible` draws the outline in the wrong place** unless the light's entity is at the origin: A-Frame adds
  three's CameraHelper under the entity, and the helper already has the shadow camera's world matrix, so the entity's
  position counts twice. Move it: `stage.scene.object3D.add(sun.getObject3D('cameraHelper')!)`. A directional light aims
  at the world origin until `target` says otherwise, and its shadow frustum with it.
- **`reflection` frees nothing when removed**: each init makes a new cube target and scene listeners, and disposing the
  target still leaves three's prefiltered copy of it. Switch it with `reflectionSwitch` (`reflection.ts`), which keeps
  one target. `test/aframe-reflection.test.ts` checks it.
- **`sphericalEnvMap` is deprecated in 1.8.0**: it warns and acts as an equirectangular `envMap`.
- **`refract` counts only when an `envMap` first loads**: A-Frame keeps the texture, its reflection or refraction mode
  included, per `envMap` value for the whole page. Setting `refract` later does nothing, and `refractionRatio` has no
  effect without it. Give the refracted look its own `<a-cubemap>` id and set `envMap` and `refract` together.
  `test/aframe-material-light-controls.test.ts` moves every control of the material and light examples and fails one
  that changes nothing three.js draws from.
- **The ambient-occlusion map reads the first UV set** with three 0.184; the docs' second-UV advice is stale.
- **`wasd-controls` ignores keys unless `document.activeElement === document.body`**: click the view first.
- **`link` navigates on its `on` event (`click`)**: set `on` to an event nothing emits to keep a portal in place;
  the link component needs `visualAspectEnabled: true` to draw a portal (`<a-link>` sets it).
- **`laser-controls` draws its ray only after `controllerconnected` with `detail.name`**; pass `model: false`
  so no controller model is fetched.
- **`sound` reads `poolSize` and `positional` only when `src` changes**: setting them later does nothing. Use
  `rebuildSound(el, { poolSize: 3 })` (`shared/audio.ts`).
- **A cursor emits each event twice**, on its own element and on the entity hit, and both bubble: with
  `cursor` on `<a-scene>`, a scene listener hears both. Skip one with `if (evt.target === scene) return`.
- **A card that spawns entities needs a limit** (`spawnLimit` in `voxel.ts`), and one that needs keys
  uses `holdKey` (`card.ts`), which releases the old key and repeats `keydown`: let the entity's position pick the
  key, so it stays in view.
- **`pool` hands back paused entities**: call `el.play()` before their animations run.
- **An `<img>` with no src in `<a-assets>` does not delay loading**; an `<audio>` or `<video>` with
  `autoplay` or `preload="auto"` and no source holds the scene until the assets `timeout` (3 s by default), which
  is how a loading screen stays up long enough to see. A stream set in `run()` comes too late, since `run()` waits
  for the scene: leave both attributes off and call `play()` there.
- **A `<style>` in `scene` markup** is moved into the iframe's `<head>` by the host; other head elements are dropped.
- **Setting a property to the value it already has does nothing**: `update` runs only when the parsed data differs.
  The data can be stale: a write to `object3D.visible` does not change the `visible` component's data, so a later
  `setAttribute('visible', …)` with the value the data still holds is skipped, although `getAttribute('visible')` reads
  `object3D`. Call `el.components.visible.update()` after it (`visible-group-and-update`). `position`, `rotation` and
  `scale` always update. `test/aframe-step-effects.test.ts` runs the steps of the `runSteps` examples twice round and
  fails one that changes nothing.
  `text` does not follow its plane's `geometry` either, so call the text component's `updateLayout()` after
  resizing the plane.

## Found building Core API, Introduction and Guides

- **`scene.setAttribute(system, prop, value)` does nothing useful**: a-scene's override passes only `prop` to
  `System.updateProperties`, which also replaces the data instead of merging. Pass the whole object:
  `scene.setAttribute('renderer', { sortTransparentObjects: true })`. Many system properties are read once at
  init anyway (`light.defaultLightsEnabled`, `shadow.type`/`autoUpdate`); check the system's `update`.
- **A custom property type's `parse` also gets the default value** (e.g. `[]`), not only strings; the docs'
  `value.split('/')` throws and blocks the scene. Guard with `typeof value === 'string'`.
- **`updateSchema` runs only when a `schemaChange: true` property changes** (or on clobber), with the data
  being applied, so comparing it to `this.data` never differs.
- **`THREE.Euler` has no `divideScalar`**, although the docs list `object3D.rotation.divideScalar(2)`.
- **The `map` property type returns the `<img>` element** for an id selector, not a URL string.
- **Markup attached after load (the host's path) lets `run()` start before `<a-asset-item>` data is set**:
  `<a-assets>` misses children that upgrade after it. Wait with `itemsLoaded()` from `dom.ts`.
- **`getAttribute('color')` on a primitive returns the DOM attribute at once; `material.color` updates a frame later.**
- **`registerComponent<D>` with an explicit `D` rejects extra methods on the definition** (no partial type
  inference): leave the generic off and narrow `this.data` locally, or put helpers on `this` in `init`.
- **The package page has ~270 cards**: headless Chrome here hits its memory cap there. Check full views one at a time.
- **A component's `tock(time, timeDelta)` gets no camera** in 1.8.0 (`callComponentBehaviors('tock', time, timeDelta)`);
  only a system's `tock` receives the third argument that `component.md` documents.
