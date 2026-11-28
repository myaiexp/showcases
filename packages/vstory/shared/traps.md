# VStory traps (@visactor/vstory 0.0.26)

Found while building this gallery. Add to it when you hit a new one.

## Setup and size

- `registerAll()` registers every character, action and graphic page-wide. `createStage()` calls
  it once per page; examples never call it again.
- VStory 0.0.26 pins VChart ~2.0.19 and VTable ~1.23, so it brings its own VChart (2.0.22)
  beside the gallery's 2.2.2. `VChart` and `VTable` imported from `@visactor/vstory` are its
  copies; never import `@visactor/vchart` in a VStory example.
- Write every story at a fixed design size with `scaleX: 'auto', scaleY: 'auto'`:
  `new Story(dsl, { dom: stage.dom, width: 640, height: 400, scaleX: 'auto', scaleY: 'auto', background })`.
  Story then scales its layer to fit the container (`core/canvas.js` getScale). Without it the
  canvas is the design size and a card crops it. A 16:10 design (640×400) fills both a 260×200
  card and the full view best; the docs' 400×400 leaves bars at the sides.
- The container must have its size when `new Story()` runs (it reads clientWidth/Height
  once). `stage.dom` does; resizing later does not rescale the story.

## Playback

- `player.play(1)` restarts at `totalTime`, the moment the last action *ends*. A story whose
  last action is an appear is never seen finished in a loop. Use `stage.play(player)`: it plays
  once, keeps ticking through a hold after the 'end' event, then replays.
- A story that ends with everything disappeared shows an empty canvas during the hold; pass a
  short hold (`stage.play(player, 600)`) or end on a visible state.
- `player.tickTo(t)` applies every action that starts before `t` at once, and each animation
  then starts at `t`, so one long jump lands mid-animation. The transport's scrubber replays
  from 0 in 30 ms steps instead. A backwards `tickTo` resets the story first.
- `player.reset()` (also run by `play()` on a played story) clears every timeline on VStory's
  *global* ticker, which all stories on a page share. Two looping cards checked side by side
  kept their own times; watch for cross-talk if a story uses `globalTickerStore` timelines.
- Release the story (`story.release()`, done by the stage), not only the player: the story
  releases its player and canvas stage.

## Characters

- Component characters (`Text`, `Rect`, `Shape`, `Image`, `Line`, `Arc`, `Polygon`, `Path`) take
  the VRender graphic attributes in `options.graphic`; their pages are vendored under
  `docs/repo/docs/assets/api/en/graphic/`. `options.text` is a second, attached text and
  `options.panel` a rect behind both.
- `Image` takes a URL or a raw `<svg>` string in `graphic.image`. Pictures come from
  `shared/images.ts` (SVG data URLs); test/vstory-offline.test.ts fails anything else.
- Characters are invisible until an appear action runs on them.

## For the reader of a VChart spec

- A `VChart` character's `options.spec` is a full VChart spec. The VChart gallery's vendored docs
  (`packages/vchart/docs/`) describe its fields; cite only VStory's own docs in `meta.docs`.
