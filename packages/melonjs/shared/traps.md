# melonJS traps (20.19.0)

What surprised us while building this gallery: page-wide state, cleanup the engine does not
do, docs claims that differ from the installed version. One entry each; add yours.

## The page

- **Every example runs in its own iframe.** melonJS keeps `state`, the event bus (whose `TICK`
  drives every Application), `loader`, `input`, `audio`, `timer`, `pool` and the default `game`
  as module state, and every Application draws `state.current()`. Two Applications on one page
  draw each other's stages. `melonExample(import.meta.url, run)` (`frame.ts`) re-imports the
  example's module inside an iframe (`frame.html`), so it gets its own engine. Never export a
  mount any other way.
- **Spread `stage.settings` first:** `new Application(w, h, { ...stage.settings, … })`. It holds
  `parent: 'screen'` (the iframe's div), `scale: 'auto'`, `scaleMethod: 'fit'`, `renderer:
  video.WEBGL` and `failIfMajorPerformanceCaveat: false`. The engine refuses a software GPU by
  default, so under `AUTO` a VPS check (SwiftShader) silently gets Canvas. WebGL 2 is pinned
  because WebGPU cannot be checked on the VPS and `AUTO` would pick it on real machines; an
  example about backends overrides `renderer` after the spread.
- **The gallery is the game's host.** `frame.ts` calls `device.setFocusEvents(false)` in the
  iframe, so clicking a slider in the gallery page (which blurs the iframe) does not pause the
  game. No example calls `setFocusEvents`.
- **Keyboard input needs the iframe focused.** In the full view, the reader clicks the game first;
  say so in the caption. Cards get no input at all: drive keys with `input.triggerKeyEvent(key,
  true/false)` from an engine timer, or move things in `update(dt)`.
- **Controls live in the gallery page.** `stage.bar` belongs to the parent document; build inputs
  with `shared/controls.ts`, which returns null in cards.
- **Timers:** `timer.setTimeout` / `timer.setInterval` (pause-aware, die with the app),
  `update(dt)` overrides, `event.on(event.GAME_UPDATE, …)` and `Tween`. No window timers or rAF
  (`test/melonjs-offline.test.ts`).

## Assets

- **Nothing fetches.** Images are canvases painted in code (a `Sprite` takes `image: canvas`),
  or `data:` URLs in a loader descriptor. Shaders are inline (`{ type: 'shader', data }`).

## Engine

- **`Renderable.scale` is a method**, not a vector: tween a holder and call
  `r.currentTransform.identity(); r.scale(k)` in `onUpdate` (the docs' "stamp").
- **The `backgroundColor` setting is CSS only.** It paints the parent element behind the canvas (our
  letterbox). The frame clears to `app.renderer.backgroundColor`, opaque black by default: call
  `app.renderer.backgroundColor.parseCSS(…)` after `init()`, with the same colour as the setting.
- **`renderer.setColor` rejects the space-separated `hsl(340 80% 65%)` form** ("invalid parameter"):
  use hex or `rgb(…)` strings.
- **Running Tweens outlive the Stage that made them.** Keep them and `stop()` them in `onDestroyEvent`,
  before their targets go with the stage's world.

## 3D

- **Mesh geometry is read as Y-up** (`rightHanded: false` negates y into the Y-down world), and an
  `InstancedMesh` instance transform goes through the same flip: a box standing on the ground at
  y = 0 is translated to `+h/2`, not `-h/2`.
- **Bodies off-screen do not move.** The built-in world integrates a body only when its renderable is
  `inViewport || alwaysUpdate`: anything that spawns above the view or travels off it needs
  `alwaysUpdate = true`, or it freezes at the edge.
- **`adapter.setPosition` / `setVelocity` take real `Vector2d`s**, not `{x, y}` literals.
- **`renderable.pos` is typed `Vector2d`**: `pos.set(x, y, z)` does not compile; use `setPosition(x, y, z)`.
- **`fillEllipse(x, y, w, h)` / `strokeEllipse` take the centre and the radii**, not a box.
- **A gradient from `setColor(gradient)` fills `fillRect`, but `fill()` of a `path2D` path stays flat.**
- **A `Sprite` with `framewidth` and no `addAnimation` cycles every frame of its sheet.** Add an
  animation to hold or choose frames.
- **Anchor preset names (`'bottom'`) work only in a `Sprite`'s constructor settings**; afterwards use
  `anchorPoint.set(x, y)`.

## Cards

- **The caption covers the bottom quarter of a 480x270 view in a card**: keep what matters above
  y ≈ 200, and keep card captions to one short line.
- **1px lines vanish when a card scales the view down**: use `renderer.lineWidth = 2` in custom draws.
- **No URLs in example strings at all** (the offline test bans `https://`): a TexturePacker JSON's
  `meta.app` can be any string, `TextureAtlas` does not read it.

## Meshes, maps, sound and text (20.19.0)

- **Winding flips with the Y mirror.** `rightHanded: false` mirrors y, so counter-clockwise Y-up
  geometry draws inside-out under `cullBackFaces`, and normals generated for a lit mesh follow the
  winding: a wrongly wound floor renders black. `shared/mesh-shapes.ts` writes faces clockwise.
- **A normalized `Mesh` scales uniformly by `width`**: `height` does not make a slab. Use
  `mesh.scale(x, y, z)`, or `normalize: false` with geometry in pixels.
- **`InstancedMesh` instance matrices are in geometry units, times the mesh scale**: with the default
  normalization, translating by pixels sends instances far away. `normalize: false, scale: 1` keeps
  them in pixels.
- **Inline Tiled maps:** a `type: 'tmx'` asset takes the Tiled JSON object in `data`; a tileset's
  `image: "tiles.png"` is matched to the loader image named `tiles`. `loader.preload(assets,
  undefined, false)` skips the loading screen.
- **Audio sprites:** the loader's `Asset` type has no `sprite` field, though the audio guide shows one;
  `audio.load({ name, src, sprite }, onload)` takes it. `audio.noise`'s `filterSweep` is a number.
- **`BitmapText`'s `font` is a loaded image name**, not a canvas; `fontData` takes the BMFont text.
- **`GlowEffect`'s uniform is `uGlowWidth`** and it has no `setWidth`.
- **`ParticleEmitter.settings` is not the live knob**: change settings through `reset({ … })`.
