# Phaser traps (4.2.1)

What surprised us while building this gallery: page-wide state, cleanup the engine does not do,
docs claims that differ from the installed version. One entry each; add yours.

## The stage

- **Spread `stage.config` first:** `new Phaser.Game({ ...stage.config, scene: … })`, then
  `stage.own(game)`. It holds `type: Phaser.WEBGL`, `parent: stage.root`, 800×600 with
  `scale: { mode: FIT, autoCenter: CENTER_BOTH }`, `audio: { noAudio: true }`, `banner: false`
  and `input.keyboard.target: stage.root`. An example that sets its own `scale` spreads
  `...stage.config.scale` into it, or the canvas stops fitting the card.
- **`game.destroy()` only flags the game;** the next step destroys it, and nothing ever loses
  the WebGL context. `stage.own(game)` runs the destroy at once and calls `loseContext()`.
  Never call `game.destroy` yourself.
- **The keyboard listens on the scene box, not window.** Phaser's default target is window, and
  `addKey`/`createCursorKeys` capture arrows and space there, which stops the gallery page
  scrolling. The full view focuses the box on pointerdown; say "click the game first" in the hint.
- **Cards get no pointer or keys.** `stage.ghost(game)` sends real mouse events to the canvas in game
  pixels (`move`, `down`, `up`, `click`, `drag`), so `pointerdown`, drag and hover handlers run. A
  `KeyboardEvent` dispatched on `stage.root` reaches cursor keys, `JustDown` and `createCombo`.
- **No sound by default** (`audio.noAudio`). An audio example sets `audio: {}` after the spread
  and `audio: true` in meta.
- **Camera follow lerp is per frame.** `startFollow(target, round, 0.05, 0.05)` lags far behind a
  fast target when the frame rate drops (SwiftShader checks, a busy gallery page): keep lerp ≥ 0.2
  where the target must stay in view.

## Showcases (fill mode)

- **`createStage(el, ctx, { fill: true })`** fills the whole mount element and follows its resizes
  (`src/stage/fill.ts`). The game size is the box × `stage.res` (1 in a card, up to 2 in the full
  view) with `scale.mode: NONE` and `zoom: 1 / res`, so the canvas has device pixels and a CSS
  size of the box; the stage calls `game.scale.resize` on every box resize and scenes hear the
  scale `resize` event. No caption, hint or bar: a game draws its HUD in a parallel HUD scene.
- **Work in CSS pixels through `shared/game/view.ts`:** `screenOf(scene)` gives the box and `res`;
  `fitCamera` fits a world rectangle; `hudCamera` makes a HUD scene's camera count CSS pixels;
  `onResize` is the way to listen (removed on scene shutdown). `pointer.x` is in game pixels:
  `pointerCss` divides by `res`; `pointer.worldX` is already world units.
- **Text through `label()`** (`shared/game/text.ts`): Inter at `resolution: res`, sharp under the
  HUD camera. `main.ts` awaits `loadFonts()` first, since a Text never redraws when a face
  arrives, then checks `stage.disposed` (a card can unmount during the await).
- **Touch:** the full view's root has `touch-action: none`; a card's has not, so a phone can scroll
  past it. Two thumbs need `input: { ...stage.config.input, activePointers: 3 }`; `Stick`
  claims only `pointer.wasTouch`. Headless checks: `caxi emulate --viewport "390x844x2,mobile,touch"`
  then reload (Phaser reads touch support at boot) and dispatch `TouchEvent`s on the canvas. A
  1280-wide view at DPR 2 under SwiftShader hits caxi's memory cap: check wide views at DPR 1.
- **Bound particles with `maxAliveParticles`, not `maxParticles`:** `atLimit()` counts alive plus
  dead pooled particles against `maxParticles`, so once the pool has filled an emitter never emits
  again. `maxAliveParticles` caps the live ones and reuses the dead.
- **Vignette paints solid colour past its radius:** `addVignette(x, y, radius, strength, colour)` fills
  every pixel farther than `radius` (0..1 of the screen) with `colour`, so a radius under ~0.75 blacks
  out the corners and edges of a game. Use radius 1 and a low strength for a gentle edge.
- **Headless touch checks set `pageX/pageY` with the scroll added:** Phaser maps touches through
  `pageX/pageY`, so a synthetic `Touch` whose page coordinates omit `scrollY` lands off target.
- **Bests (`best.ts`) are for human runs:** `createFlow` never writes in a card or for the
  autopilot.

## Assets

- **Nothing fetches.** Draw textures with `graphics.generateTexture(key, w, h)`,
  `this.textures.createCanvas`, or load `data:` URLs in `preload`.
- **Normal maps from code:** either `this.textures.addCanvas(key, colour).setDataSource(normalCanvas)`,
  or `this.load.image(key, [colourDataURL, normalDataURL])` in `preload`.
- **Headless fonts fall back:** Impact or Georgia render as a default face in VPS screenshots, so text
  widths differ from a real browser.

## TypeScript

- **`noImplicitOverride` is on:** a Scene's `update()` and a ParticleProcessor's `update` need `override`.
- **No constructor parameter properties** (`erasableSyntaxOnly`): declare fields and assign them.
- **Class-field initialisers that call `this.add.*` run before the scene exists:** build in `create()`.
- **`TweenBuilderConfig` requires `targets`:** type a reusable option object `Omit<TweenBuilderConfig, 'targets'>`.
- **A tilemap's `createLayer` is typed `TilemapLayer | TilemapGPULayer`** even without the gpu flag:
  type the field as the union, or cast to `TilemapLayer` for CPU-only calls (`renderDebug`).
- **`sound.decodeAudio` exists only on `WebAudioSoundManager`:** cast `this.sound`. WAV bytes as an
  `ArrayBuffer` decode, and `Sound.Events.DECODED` fires when done.

## Engine

- **`setInteractive({})` breaks input:** a config object with neither `hitArea` nor `pixelPerfect` leaves no
  hit-area callback, and every pointer move throws `input.hitAreaCallback is not a function`. Call
  `setInteractive()` with no argument for the default bounds.
- **Pass `undefined`, not `null`, for an absent frame** (`rt.stamp(key, undefined, x, y, cfg)`).
  RenderTexture `draw`/`erase`/`stamp` place the texture centred on (x, y).
- **`Group.children` is a `Set`:** iterate `getChildren()`. A v4 Group has no batch `setScale`; use
  `propertyValueSet('scaleX', v, step)`.
- **`physics.closest(source, targets)` returns one of the targets you passed** (game objects in, game
  object out), and `matter.intersectRay` returns bodies, not collision pairs.
- **Filters clip at their padding.** A strong glow or shadow can be cut off at the object's bounds:
  `setPaddingOverride(left, top, right, bottom)` widens the region.
- **`game.loop.actualFps` ignores `fps.limit`:** it reports the rAF rate. Count `update()` calls to show the limit.
- **`scene.launch('X')` needs X in the game config's scene list;** otherwise nothing happens and nothing throws.
- **`this.time` stops when the game or the scene's clock is paused:** a control that resumes it runs on `stage.every`.
- **The `ScaleManager` mode is fixed at boot** (there is no `setScaleMode`): change `setGameSize`, `setZoom`,
  `setParentSize`, or resize `stage.root` (RESIZE follows within `resizeInterval`; FIT and ENVELOP re-fit).

## Docs and typings that differ from 4.2.1

- **Noise factories are lowercase:** `this.add.noise`, `noisecell2d`, `noisecell3d`, `noisecell4d`,
  `noisesimplex2d`, `noisesimplex3d`. The v4-new-features guide writes `this.add.noiseCell2D()`,
  which does not exist (the classes keep their capitals: `Phaser.GameObjects.NoiseCell2D`).
- **`RetroFont.Parse` returns the whole cache entry** (`{ data, frame, texture }`): pass it straight to
  `cache.bitmapFont.add(key, entry)`. The text guide's `{ data: Parse(...) }` renders black. `RetroFontConfig`
  keys are the dotted strings `'offset.x'`, `'spacing.x'`.
- **v4 `BitmapText` has no `setCharacterTint` or `setWordTint`,** though the text guide lists them.
- **`load.pack` is typed string-only but takes an object;** `load.addPack` is typed for it. A scene config `pack`
  needs a cast. `load.json(key, object)` and `load.atlas(key, image, jsonObject)` take objects.
- **`Path.getBounds()` is typed `Vector2` but returns a Rectangle.**
