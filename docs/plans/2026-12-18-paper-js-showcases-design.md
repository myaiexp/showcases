# Paper.js showcases

Date: 2026-12-18. Mase asked for proper Paper.js showcases: original pieces that show what
the library can really do, not docs ports. They follow the showcase kind from
`docs/plans/2026-12-18-showcases-design.md` (session 140afc99): `showcase.ts`, the wide
320px cards, the quality bar and per-batch verification in `docs/showcases.md`. This doc
covers only what is specific to Paper.js: the stage it needs and the set of pieces.

## What Paper.js is good at, and what the set must show

Paper.js is a vector geometry engine with a scene graph. Any canvas library can draw lines;
what Paper.js has that the others in the repo don't is exact Bézier geometry you can operate
on: boolean operations, intersections, offsets and outlines, smoothing and simplifying,
hit testing down to segments and handles, clip masks over rasters, rasterizing vector art,
symbols, and SVG/JSON in and out. 0.17 adds stroke profiles, live effects, pattern colours,
`dash()`, `arcTowards()`, and text that flows in areas (`AreaText`, `textWrap`) and along
paths (`PathText`).

Each piece is a finished thing a person would want to use or look at, and its interaction
leans on that geometry: the user cuts, slices, edits or routes, and Paper.js computes the
result. The nine "Highlights" examples (previously the reference gallery's "Showcase"
section: `text-around-a-moon`, `calligraphy-ribbon`, `boolean-mandala`, …) are small one-idea
demos of 60–90 lines; the set below does not repeat their idea.

## The stage: `fill` mode in `shared/stage.ts`

Today's stage is fixed: a 280 × 200 card, or a full view capped at 760 × 440 with a control
bar and hint underneath. A showcase owns its whole mount element (560 × 320 card,
`min(78vh, 720px)` × up to 1200 full view, 340 × 320 on a phone), so `createStage` gains
`fill: true`:

- **`el` is the size authority.** In the full view `el` has only a `min-height`, so its
  height would follow a normal-flow child and could never shrink (and an observer on it
  could ratchet). So in fill mode `el` gets `position: relative` (its previous inline
  value restored on dispose), and the frame is `position: absolute; inset: 0` inside it, out
  of flow. The `box` column is not created; `stage.box` is the frame.
- The size is `el.clientWidth × el.clientHeight`, read at creation (fallback 560 × 320 when
  either is 0, i.e. not laid out yet). Cards and full views take the same path: the current
  code's fixed 200px preview height does not apply in fill mode.
- No border radius, no hint, no bar: `stage.bar` is null, so the `shared/controls.ts`
  helpers return null and are not used by showcases. A showcase draws its own controls as
  HTML appended to `stage.frame` over the canvas, styled in its `style.css`, because
  controls are part of the design and a full-height stage leaves no room under it.
- A `ResizeObserver` on `el` (cards and full views alike, since grid cards change width with
  the window). Its callback ignores sizes where either side is 0 (a hidden or detached
  card) and sizes equal to the current one, which also makes its first call after
  `observe()` a no-op. On a real change it sets the canvas's CSS size and
  `view.viewSize`, refits the scene, then calls each `stage.onResize(fn)` listener with the
  scope active, each in a try/catch that logs (like the stage's other callbacks), so a
  throw does not stop the others. Disconnected on dispose.
- `stage.onResize(fn)` also calls `fn` once immediately if a scope is already owned, so a
  piece writes its layout once, in the listener, and registers it after `own()`.
- `scene` keeps its meaning but becomes a **minimum** scene: `own()` (and every refit) zooms
  so the whole `[w, h]` rectangle fits (contain) and centres it, and the extra width or
  height of the canvas stays visible around it. Pieces with a fixed design space (the
  jigsaw board, the snowflake) use it and paint their backdrop over `view.bounds` in
  `onResize`. Pieces that lay out to the canvas (the map, the poster) omit `scene`; zoom
  stays 1 and they lay out from `view.bounds` in `onResize`. traps.md's "never
  `view.bounds`" stays the rule for reference examples and is scoped as such; the new
  Showcases section gives the fill-mode rule.
- `stage.width` / `stage.height` become getters that follow the resize.

Everything else (`run/every/after/wait/repeat`, `ghost`, scope ownership and teardown) is
unchanged, so the traps in `shared/traps.md` apply as written. Reference examples keep the
non-fill stage untouched. `shared/traps.md` gains a "Showcases" section for this mode and
for traps found while building.

Overlay controls live in each showcase's own files. No shared showcase toolbar: each piece
designs its controls. They run their handlers through `stage.run` (the scope trap).

## The set (eight, two batches)

Every piece: a preview that plays a scripted loop through `stage.ghost(view)` or runs on
its own; full-view input by pointer, with touch (Paper's view handles touch events, so
`Tool` and item events cover both); expensive geometry (booleans, offsets) only on input
events or throttled, never every frame on curved paths; an "Export SVG" button where the
result is a drawing worth keeping (a Blob download in the full view only). Every key
shortcut also has an on-screen button, since a phone has no keyboard. Text pieces
`await loadFonts()`, then check `stage.disposed` and re-activate (traps.md § Text).

Frame-rate budget for a mid-range phone: blend modes and shadows are applied to one
overlay group, not per item, and shadow blur is lowered in the preview; geometry with
many segments that changes rarely sits in a `Group#buffered` group.

### Batch 1

1. **`jigsaw-workshop`: a jigsaw cut from vector art.** A vector landscape (gradient sky,
   layered smoothed hills, sun, a few trees as symbols) is drawn, then `rasterize()`d. A
   grid of jigsaw pieces is cut from shared edge curves: each interior edge is one
   seeded Bézier tab curve, used forward by one piece and reversed by its neighbour, so
   edges mate exactly with no booleans (booleans are numerical and would leave hairlines,
   and 48 × several curved booleans at every reshuffle is too slow). Each piece is a
   clip-masked group of the raster; its mask path keeps a transparent `fillColor` so
   `hitTest({ fill: true })` finds it. The pieces are scattered; drag them, and a piece
   dropped near its home snaps with a tween and locks; finishing plays a short sweep.
   Controls: piece count (12 / 24 / 48), new picture (reseeded art), shuffle. Preview: the
   ghost drags pieces home one by one, then it reshuffles. APIs: Path smoothing and
   `join`, gradients, SymbolDefinition, `rasterize`, clip masks, item events, `hitTest`,
   Tween.

2. **`papercut-snowflake`: fold, cut, unfold.** A paper wedge (a 30° sector, the fold of a
   12-fold snowflake). The user cuts it by dragging closed lasso strokes (simplified, then
   closed) or tapping notch shapes from a small palette; each cut is a `subtract` on the
   wedge, with a pale scrap that falls away. "Unfold" tweens twelve copies into place,
   alternate ones mirrored with a reflection matrix (`scale(-1, 1)`), as SymbolItems of one
   definition whose `item` is replaced after each cut, and the unfolded flake turns slowly
   over a paper texture (a canvas painted in code, `shared/images.ts` style). Refold to
   keep cutting; export SVG (the flake united into one path: twelve curved `unite`s, run
   only on the export click). Preview: the ghost cuts three notches, it unfolds,
   holds, refolds with new cuts. APIs: Tool events, `simplify`, `subtract` / `unite`,
   Matrix (reflection), SymbolDefinition / SymbolItem, Tween, `exportSVG`.

3. **`stained-glass`: slice a window.** An arched window of glass panes. Drag a line across
   it and every pane the line crosses splits in two along it (each pane intersected with
   and subtracted by the half-plane polygon on one side of the cut). New panes take
   neighbouring hues; lead came is the panes' stroke with round joins plus an `outline()`
   of the arch frame. Light: one radial-gradient sun item over the whole window,
   `blendMode: 'screen'`, drifts across the glass on `onFrame` (one blended item, never one
   per pane), and each pane has a subtle elliptical (`Color#aspect`) gradient whose origin
   and destination are recomputed from the pane's bounds after every split. Tap
   a pane to cycle its colour (hit test). Undo and reset. Preview: the ghost slices the
   window three times, then it resets. APIs: `intersect` / `subtract`, `getIntersections`,
   gradients with aspect, blend modes, `outline`, `hitTest`, onFrame.

4. **`bezier-studio`: a small vector editor.** A pen tool (click for a corner, drag to pull
   symmetric handles, click the first point to close), a select tool (drag items, drag
   segments and handles found by `hitTest` with `segments` / `handles` / `stroke`), shape
   stamps (star, circle, rounded rectangle, polygon), boolean buttons (unite, subtract,
   intersect, exclude, divide), smooth / simplify on the selection, colour swatches,
   undo/redo by `exportJSON` snapshots, export SVG. Booleans need two shapes without a
   modifier key: with one shape selected, a boolean button enters a "pick the second
   shape" state (a prompt in the toolbar), and the next tap on a shape applies it; Shift+tap
   also adds to the selection on a desktop. Every key (V / P tool switch, Delete, Ctrl+Z /
   Ctrl+Shift+Z) has a toolbar button. Selection is drawn by Paper's own selection rendering
   (`selected`, `fullySelected`, `selectedColor`). Preview: the ghost draws a pen shape,
   stamps a star, selects both and unites them. APIs: Tool, `hitTest` options, Segment /
   handles, `selected`, booleans, `smooth` / `simplify`, JSON, SVG, KeyEvent.

### Batch 2

5. **`island-atlas`: a generated sea chart.** A seeded island: a noisy closed polygon of
   at most ~60 points, smoothed for display. Depth contours are `offset()`s of that coarse
   polygon (not the smoothed path), outward in steps, shaded from shallow to deep; inland,
   height contours by negative offsets. They are computed once per island, never per
   frame, and the chart sits in a buffered group. Place names run along the coast and a
   river with `PathText`. A compass rose built from booleans. Drag across the sea to plot
   a route: it is a `dashArray` line (redrawn on each move), its stretches over land (found
   with `getIntersections` against the coastline) are drawn as a dotted portage, and its
   length in leagues (`path.length`) is labelled along it with `PathText` when the drag
   ends. New island, export SVG. Preview: islands regenerate and a route plots itself.
   APIs: `offset`, `smooth`, `getIntersections`, `PathText`, booleans, buffered groups,
   `exportSVG`.

6. **`transit-map`: a city metro diagram.** Lines are octilinear polylines whose corners
   are rounded: at each corner the path runs to the point a fixed radius before it, then
   `arcTowards()` the point the same radius after it (equal tangent lengths, so the arc
   leaves tangent to the second leg); each line has a white casing (a wider stroke beneath,
   or `outline()`), interchange stations are capsules united from circles, names are
   PointText placed off the line. Tap two stations to route between them (a breadth-first
   search over the station graph): the route's lines stay bright, the rest fade, and a
   train dot runs along it with `getPointAt`. A line under construction is `dashArray`
   dashed. Controls: new city (seeded generator), clear route. Preview: routes play one
   after another. APIs: `arcTowards`, `outline`, `unite`, PointText, item events,
   `getPointAt` / `getTangentAt`, dashes, Tween.

7. **`neon-workshop`: draw a neon sign.** Strokes drawn on a dark brick wall become glass
   tubes: the stroke is simplified, drawn as layered strokes (a wide blurred `shadowColor`
   glow, the coloured tube, a thin white core) with `blendMode: 'add'`, and the tube's
   glass edge is its `outline()`. Tubes power on in sequence with a flicker; the wall picks
   up a coloured spill. The wall is a `PatternDefinition` tile of brick paths. Choose a
   tube colour; a power switch; one ready-made sign at start (a cocktail-glass outline
   built from paths). At most 12 tubes (the oldest is removed), the glows sit in one
   `'add'`-blended group, and the preview uses a smaller shadow blur. Preview: the starter
   sign flickers on, then a new tube draws itself in. APIs: Tool, `simplify`, shadows,
   blend modes, `outline`, PatternDefinition, `dashArray` / `dashOffset` (the draw-on
   animation), onFrame.

8. **`guilloche-note`: a banknote engraving generator.** A banknote face engraved in
   guilloché: rosettes from hypotrochoid paths, a border band of interference curves, a
   denomination numeral filled with a `PatternDefinition` of fine lines, microtext running
   along a frame curve with `PathText`, and a portrait-free emblem. Paper has no glyph
   outlines, so the numeral is built in code: digit skeletons (a small polyline digit set
   in the piece's data file) stroked wide and turned into areas with `outline()`, united
   into one compound path. Strokes use stroke profiles so the engraved lines swell and
   thin; a compound path's children lose their profiles, so each rosette line is its own
   `Path`, and the whole plate sits in a buffered group. Sliders in a "plate" panel (part
   of the design) change rosette ratios and colours: `input` rebuilds a draft at a quarter
   of the segments, throttled to one rebuild per frame, and `change` rebuilds in full.
   Export SVG drops profiles (the docs say so), so export first `outline()`s each profiled
   line into a filled path, behind a "preparing" state on the button. Preview: the
   parameters drift slowly so the rosettes breathe, rebuilt at the draft resolution at
   most a few times a second. APIs: Path construction, `strokeProfile`, `outline`,
   PatternDefinition, PathText, CompoundPath, buffered groups, `exportSVG`.

`lead` in `package.ts` orders the showcases: jigsaw, papercut, stained glass, studio, then
batch 2.

## Building and verification

The builder rules (purity, scope trap, offline test) are the reference gallery's. Each
piece is one folder with `showcase.ts`, `main.ts` as the readable entry and helper files
(scene, geometry, input, ui), each ≤300 lines with a header line, built from
`packages/paper-js/docs/` and `node_modules/paper/` only, and citing the docs files whose
APIs it uses.

Load: this session and at most two implementer subagents at a time (Mase's limit), one
piece each. Subagents never start a dev server or a browser; they run `pnpm check:pkg
paper-js` and mount probes. This session runs the one dev server and does the per-batch
verification from `docs/showcases.md` (cards page, screenshots at 1280 and 390, one
scripted interaction per piece, a reviewer pass), then commits and deploys the batch. If the
dev server or browser hangs, the session stops and reports rather than starting another.

Batch 1 deploys on its own; Mase judges it before batch 2 is built.

## Out of scope

Converting the nine Highlights examples into showcases: they are docs-sized demos and stay
in the reference. A shared overlay-controls module for paper-js showcases: written only if
batch 1 shows the four pieces duplicating the same control code.
