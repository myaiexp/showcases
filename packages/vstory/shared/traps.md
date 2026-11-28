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
  once, keeps ticking through a hold after the 'end' event, then plays a fresh copy.
- A story that ends with everything disappeared shows an empty canvas during the hold; pass a
  short hold (`stage.play(player, 600)`) or end on a visible state.
- `player.tickTo(t)` applies every action that starts before `t` at once, and each animation
  then starts at `t`, so one long jump lands mid-animation. The transport's scrubber steps
  forward in 30 ms; seeking backwards starts from a fresh story.
- A story played twice is not played the same way twice: `play()` on an ended story runs
  `story.reset()`, which leaves characters as the last run left them (a caption that appeared
  stays visible before its appear action, a chart keeps its bar heights). Reloading the DSL with
  `story.load()` did not fix it either. `stage.play()` builds a new Story and Player from a
  deep copy (VUtils.cloneDeep: toDSL() returns the live configs, which actions write into) of
  the DSL for every loop, so code that needs the playing pair later reads `stage.current()`.
- `player.reset()` (also run by `play()` on a played story) clears every timeline on VStory's
  *global* ticker, which all stories on a page share. Two looping cards checked side by side
  kept their own times; watch for cross-talk if a story uses `globalTickerStore` timelines.
- Release the story (`story.release()`, done by the stage), not only the player: the story
  releases its player and canvas stage.

## Chart actions

- `highlight` runs an animation on every mark it restyles, which cuts short a mark's appear
  that is still running: a bar stops at its height so far while its label sits at the full
  value. Start it after the appear (oneByOne staggers the last bar to the end of the duration).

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

## Types

- The DSL typings in 0.0.26 are narrower than the docs: they reject the WaveScatter character's
  options and bounce's `type`/`flipY` payload fields, among others. Build the characters and acts
  arrays untyped and assert once: `new Story({ characters, acts } as IStoryDSL, …)`.

## Actions

- `wipe` with `from: 'left'` or `from: 'bottom'` draws only a hairline (0.0.26): `right` (the default) and `top`
  work. `wipe` also needs `from` in the animation block, not in `payload`.
- Effect parameters (`ratio`, `from`, `fromRatio`, `pos`, `isVariableSpeed`, `clipRange`, `params`) go in the
  `animation` block next to `effect`, since the processors read them from it.
- `position.right`/`bottom` are measured against the canvas stage's pixel size, not the design size, so in a
  scaled card they give a negative width and nothing draws. Use width/height.
- `options.padding` on a Text with a panel grows the panel (right and bottom) but does not move the text in
  from the left/top.
- `animation.loop` is read only by chart actions; component actions ignore it. Loop with `player.play(1)`.

## Story & Player

- `story.addCharacter(config, { sceneId, actions })` takes bare actions (`{ action: 'appear', startTime, payload }`),
  not `{ characterId, characterActions }` wrappers; Story adds the character id itself. A wrapper logs
  "获取processor失败 ... 是否支持 undefined" every frame.
- Characters added to a story that is already playing (`play(-1)`, even with an appear `startTime` at the
  current time) never showed in 0.0.26. Add every character before `play`, then remove or play.
- `theme` / `ThemeManager.registerTheme` only carry each character's internal `runtime.list`, not styles, so there
  is nothing to restyle through them.
- `layerViewBox` is in canvas pixels (after `scaleX/scaleY: 'auto'`), and the layer origin moves to its top left:
  multiply a design-size box by the fit scale and write characters relative to the box. `layerClip` defaults to true.
- `new Story(dsl, { canvas })` takes its fit scale from `canvas.width / devicePixelRatio`: size the canvas to its
  box in pixels, not to the design size.

## Extensions

- `registerAll()` leaves the vstory-external characters out: call `registerX()` and `registerXAction()` (see
  `shared/comp-external.ts`, `useExternal`). A PopTip or LabelItem points at its own left/top, not at the middle
  of its box. A custom character needs `static RuntimeMap = { BaseGraphic: true }` or `position`, `graphic`, `text`
  and `panel` are never applied (it draws at 0,0).
- `DynamicLine` (a line chart with a scrollBar) throws in VChart's ScrollBar `_initData` ("reading 'target'")
  for every spec tried (axis/filter modes, axis ids, data shapes): the series raw data is undefined when the
  scrollBar is created. No example for it.

## Charts

- Appear on a pie with `effect: 'pieLeap'` (selector `pie`, `oneByOne`) leaves the last slice out
  at the end of the story in 0.0.26 (the 5th of 5, still missing 2 s after the action ended), so no
  example uses it. `barLeap` and `barBounce` on bars finish all five.
- Axis labels in a scaled-down card: give `label.style.fontSize` 16 in the 640x400 design
  (`AXES_BIG` in `shared/charts-story.ts`), or 12px labels shrink to about 5px in a card.
- A card page with 3+ chart cards can reach the browser's 1.2 GB cap; check chart cards two at a time.
- A chart's `title` (spec.title or `options.title`) never appears in 0.0.26: the default appear fades its
  `baseOpacity` "to the current value", which is 0 once the story has hidden it, so it stays invisible (the
  room for it is still reserved). `effect: 'grow'` does not help. No example shows a chart title.
- A VTable character adds a `div.input-container` (its editor host) next to the canvas inside the story box.
  In the flex-centred `.vs-story` it shoves the canvas left, cropping a card. `shared/charts-table.css`
  (imported by `charts-story.ts`) takes it out of flow.
- Rich text (`textConfig` runs): on the VPS's headless Chrome each run after the first on a line
  starts one or two characters early and overlaps the run before it, with or without the
  typewriter effect, an explicit fontFamily, or equal sizes and weights. Not checked in a real
  browser (2026-11-28); `rich-text` shows it as is.
