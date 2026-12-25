# Paper.js traps (paper 0.17.0)

Found while building this gallery. Add to it when you hit a new one.

## Scope, stage and teardown

- Every example is `const stage = createStage(el, ctx, { scene: [w, h] })`, then
  `const scope = new paper.PaperScope(); scope.setup(stage.canvas); stage.own(scope);`, then
  `return stage.dispose`. `own()` fits the scene into the canvas (`view.zoom`, `view.center`), so
  full views and 280×200 cards draw the same scene in scene units; it also removes the scope's
  views (frame loop, DOM listeners) and projects on cleanup. `test/paper-js-offline.test.ts`
  fails a `setup()` without `stage.own()`, and any `paper.setup()` / `paper.install()`.
- Reference examples lay out with `stage.scene`, never `view.size` / `view.bounds`: after the
  fit those are the canvas in project units, which differs between cards and full views.
  Showcases follow the other rule in § Showcases.
- `new Path()` and every other item constructor inserts into the project of the **active**
  scope, a page-wide variable. `setup()` and `own()` activate the scope, and Paper activates it
  again before a view's `onFrame` and a tool's handlers. Timers, promises and DOM listeners do
  not: use `stage.every/after/wait/repeat/run`, and the controls in `shared/controls.ts`, which
  activate first. Otherwise a card's new items land in another card's project.
- `paper.view`, `paper.project` and `paper.tool` belong to the page-wide default scope, which no
  card owns. Use `scope.view`, `scope.project` and `new paper.Tool()` (it joins the active scope).
  The classes are shared: `const { Path, Point } = paper` is fine.
- `view.onFrame` runs only while the canvas is in the viewport and the page is visible.
  Paper redraws by itself after changes (`autoUpdate`); no `view.draw()` needed.

## Showcases (fill mode)

- `createStage(el, ctx, { fill: true, scene? })`: the canvas fills the mount element, a
  560 × 320 card or the full view, and follows it as it resizes. There is no hint and no bar
  (`stage.bar` is null, so `shared/controls.ts` returns null): controls are the piece's own
  HTML, appended to `stage.frame` over the canvas, with handlers wrapped in `stage.run`.
- The canvas's shape changes (340 × 320 on a phone, up to 1200 × 720), so lay out in
  `stage.onResize(fn)`, registered after `own()`: it runs once at once, then after every
  resize, with the scope active. With `scene`, the whole scene rectangle stays in view and the
  extra width or height shows around it: paint backdrops over `scope.view.bounds`, not the
  scene. Without `scene`, zoom stays 1 and `view.bounds` is the canvas: lay out from it.
- `scope.setup()` and `stage.own()` stay in `main.ts`: the offline test looks for them there.
- Centre an absolute overlay bar with `left: 0; right: 0; width: fit-content; margin-inline: auto`,
  never `left: 50%; transform: translateX(-50%)`: a box with `left: 50%` shrink-fits into half the
  frame, so a wrapping bar breaks into one button per row on a phone.
- Reserve an overlay bar's measured `offsetHeight` in the layout (re-measured on resize and when its
  text changes), not a constant: bars wrap at 340px and text-bearing bars change height.

## PaperScript vs JavaScript

- Tutorials and reference snippets are PaperScript: `point1 + point2`, `point * 2` and global
  `onMouseDown` / `onFrame` functions. In TypeScript use `add`, `subtract`, `multiply`, `divide`,
  and set `view.onFrame` / `tool.onMouseDown` (Getting Started › Using JavaScript Directly).
- Items have no fill or stroke by default: set colours. The pane is dark ink (`INK`, CSS only,
  so it never appears in exportSVG/rasterize); the docs' black strokes vanish on it.

## Input (cards)

- Paper keeps one set of mouse state for the whole page (pressed flag, hovered/dragged items,
  last point) and listens for moves and releases on the document. Cards drive input with
  `stage.ghost(scope.view)`: `hover`, `drag`, `click` through `View#dispatchMouseEvent`, one
  gesture at a time page-wide, and `key` through `View#dispatchKeyEvent`. Never send DOM events.
- Key events come from the document to the focused view: real typing only in full views.
- Paper's key listener is on the document and delivers to the first visible view, so a tool's `onKeyDown`
  hears typing anywhere on the page, cards included. Install key handlers only in full views (`!stage.preview`),
  ignore events while an input, textarea, select or contenteditable has focus, and return `false` (which
  prevents the default) only for keys actually acted on, so Enter still reaches a focused button.

## Text

- `fontVariations`, `features`, `justifySpacing`, `hyphenation` (except soft hyphens, U+00AD)
  and `composer` are "kept for hosts": the canvas doesn't draw them. Don't build an example on them.
- Text is measured with the canvas: `await loadFonts()` (`shared/fonts.ts`: Inter, Lora, Caveat)
  before creating text in those families, then check `stage.disposed`, then `stage.run(...)` or
  activate the scope, because the await lost it.

## Page-wide registries

- `new Effect({ type, … })` registers under `type` for the whole page, replacing any earlier one.
  Custom effects use unique types (`showcase-<slug>`) and are left registered.

## Offline (test/paper-js-offline.test.ts)

- No URL literals, no `fetch`. `new Raster('…')`, `source = '…'` and `{ source: '…' }` take
  canvases or data: URLs from `shared/images.ts`; `new Raster('id')` reads an element by id,
  so pass the element. `importSVG('…')` with anything but markup fetches it: pass an SVG
  string starting with `<` or an element.

## Paths, booleans and styles

- Boolean results copy the attributes of the first operand, `visible = false` included, and the
  operands stay in the scene: remove them, or pass `insert: false` when building them.
- A rare pair of overlapping curved shapes (about one snowflake cut in a thousand) gets an empty path from every
  boolean, `unite()` included. The same shape reversed comes out right. In a showcase, where shapes move or the reader
  draws them, use `combine(op, a, b)` (`shared/combine.ts`), which tries again on an empty result
  (`test/paper-js-booleans.test.ts`); to cut an item in two use `split(item, shape)` (`shared/split.ts`), which
  checks that the two areas add up (`test/paper-js-papercut.test.ts`).
- A CompoundPath paints every child with its own one style, so a child's `fillColor` does nothing.
  To colour the pieces (e.g. of `divide()`), clone each child out (`clone({ insert: false })`) into a Group.
- `offset()`, `outline()` and `dash()` on curved segments are slow (~50 ms per offset of a smoothed
  star under the VPS's software rendering): run them on polygons, or recompute every few frames.
  Measure a card alone with the cards page or a mount probe; aim for ≥ 20 fps there.
- `path.flatten(n)` takes a flatness tolerance, not a step length: resample with `getPointAt`.
- `item.onDraw`'s `event.context` is in the item's own coordinates; a path without a matrix has
  the project's origin, so draw at `item.bounds.center`, not (0, 0).

## Typings (paper.d.ts 0.17.0)

- `strokeProfile` is typed as `StrokeProfileStop[]`: write `new paper.StrokeProfileStop({ … })`
  (plain objects work at runtime). `Matrix#rotate` needs a centre: `rotate(a, new Point(0, 0))`.
  `Style` has no typed `set`: assign properties one by one. `EffectInstance` can't be constructed:
  use `item.addEffect({ type, parameters })` or set `item.effects`.
- `new AreaText({ … })` and `new PathText({ … })` take `textPath: path`; a bare Rectangle works
  only as the positional argument (`new AreaText(rect)`).
- `PathItem#resolveCrossings` exists in the source but is neither documented nor typed: skipped.

## Transforms, tweens, rasters and PaperScript

- With `applyMatrix` true (the default for paths), `scale()` and setting `scaling` bake into the
  segments, so setting `scaling` every frame compounds: give items scaled per frame `applyMatrix: false`.
- `item.position`, `item.rotation` and friends are live linked values: `clone()` them before
  keeping them as a tween's `from` or a home position.
- `Raster#smoothing` is a string (`'off'`), not a boolean. `setPixel()` per pixel per frame goes
  through the canvas each time and churns memory: throttle it, or use `setImageData`.
- In PaperScript an array on the left of an operator (`[280, 200] + p`) is not converted to a
  Point: start with `new Point(…)`. `Rectangle` and `Point#rotate` want all their arguments in
  the typings (`new Rectangle(0, 0, 0, 0)`, `rotate(deg, [0, 0])`).
- Ghost gestures wait their turn page-wide: a card that clears its drawing before
  `await ghost.drag()` shows an empty frame while it waits. Clear in `tool.onMouseDown` instead.
- The tutorial's PaperScript interop shares `window.globals` between scripts, which would leak
  between cards: not built. `paper.install()`/`paper.setup()` are banned (default scope).
- `item.tween(from, to, { start: false })` never runs if started later with `tween.start()`: the
  item's frame listener removes itself on the first frame while the tween isn't running. To delay
  a tween, call `stage.after(ms, () => item.tween(...))` instead.
- `definition.item = x` (and `new SymbolDefinition(x)`) centres the item on the origin; pass
  `dontCenter` (`new SymbolDefinition(item, true)`) to keep its own coordinates, e.g. a wedge
  whose apex must stay the rotation centre. `symbolItem.definition = newDef` swaps the shape.
- `PathItem` is typed without `area` (Path and CompoundPath have it): cast to `paper.Path`.
- `exportJSON()` writes `selected: true`, and `exportSVG` writes hidden items as `visibility="hidden"` plus a
  `<filter>` for any shadow: take the selection off (`project.deselectAll()`) and `remove()` helper items
  (shadow sheet, grid, overlay layer) around the call, then put them back. Undo by snapshot works as
  `group.importJSON(groupJson)`: a Group importing its own JSON replaces its children.
- Never `remove()` an item from inside its own tween's `then()` (or any frame handler of its own):
  the view's frame-item count goes out of balance and every other tween stops, leaving flakes
  half unfolded. Hide it and remove it later (next gesture, or `stage.after`).
- Even on a 40-point polygon an `offset()` costs ~30-100 ms (bevel the slowest), so ten bands in one go stall a card for
  half a second. Compute them one per `stage.after` step into pre-made slot groups (z-order fixed up front); the chart
  then draws in outward, as island-atlas does.
- `arcTowards(to)` takes its start direction from the last curve's end tangent, so rounding a corner as
  "`lineTo` the point a radius before, then `arcTowards` the point a radius after" needs radii of at most half a leg, and the
  `lineTo` must be skipped when it would repeat the current point (a zero-length curve has no tangent).
- A `strokeProfile` costs its outline: ~150-400 ms (VPS, software) for one trochoid of 20-50 segments, however few stops it
  has, and ~20 ms even for a 4-segment circle. The outline is cached per path until its geometry changes and is cloned on each
  draw. So profile a handful of hero lines (guilloche-note: four), one per `stage.after` step after the plain lines are drawn,
  never dozens in one rebuild, and rebuild geometry without profiles while a slider moves.
- A buffered group that has a matrix of its own (a position or rotation with `applyMatrix: false`) and a child with a stroke
  profile (or any effect) draws almost nothing: Paper's `Item#getPreviewBounds(viewMatrix)` applies the group's matrix a second
  time when a descendant has effects, so the buffer canvas is placed off the content (only a fragment shows). Keep the
  buffered group at identity and put the transformed group inside it (guilloche-note's rosettes).
