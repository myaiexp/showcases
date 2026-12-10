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
  Cards never get keys: drive the game from timers or `update`.
- **Cards get no pointer.** `stage.ghost(game)` sends real mouse events to the canvas in game
  pixels (`move`, `down`, `up`, `click`, `drag`), so `pointerdown`, drag and hover handlers run.
- **No sound by default** (`audio.noAudio`). An audio example sets `audio: {}` after the spread
  and `audio: true` in meta.

## Assets

- **Nothing fetches.** Draw textures with `graphics.generateTexture(key, w, h)`,
  `this.textures.createCanvas`, or load `data:` URLs in `preload`.

## Docs that differ from 4.2.1

- **Noise factories are lowercase:** `this.add.noise`, `noisecell2d`, `noisecell3d`, `noisecell4d`,
  `noisesimplex2d`, `noisesimplex3d`. The v4-new-features guide writes `this.add.noiseCell2D()`,
  which does not exist (the classes keep their capitals: `Phaser.GameObjects.NoiseCell2D`).
