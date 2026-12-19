# Pts showcases

Date: 2026-12-19. Mase asked for proper Pts showcases: original generative and interactive
geometry pieces that show what the library can do when its parts are combined, not docs ports.
They follow the showcase kind (`docs/showcases.md`: `showcase.ts`, the wide 320px cards, the
quality bar, per-batch verification). This doc covers what is specific to Pts: what the set must
show, the stage's fill mode, and the eight pieces. Mase asked for the batches to land without a
verdict between them, so the forks below were decided in-session.

## What Pts is good at, and what the set must show

Pts treats geometry as data. A `Pt` is a Float32Array with vector maths, a `Group` is an array of
Pts with transforms (`rotate2D`, `reflect2D`, `scale`, `shear2D`), and static classes compute on
them: `Line`, `Rectangle`, `Circle`, `Triangle` and `Polygon` (intersections, rays, hulls,
centroids, areas, hit tests), `Curve` (Catmull-Rom, cardinal, B-spline, Bézier), and since 1.0
`Path`, exact polygon booleans (`unite`, `intersect`, `exclude`, `minusFront`, `minusBack`,
`divide`, `crop`). Generators make point sets (`Create.sampling` / `PoissonDisk`, `radialPts`,
`gridPts`, `noisePts`, `delaunay` with `voronoi(bound)` and the neighbour mesh, `Create.flock`).
Around them sit `Color` (nine spaces, Oklch), a verlet `Physics` engine (World, Particle, Body
with links, body-body collisions), `Tempo` (beat time), `UI` (hit-tested buttons and draggers),
`Img` (editable canvases with pixel access), `Typography` (fitting text to boxes), and two render
targets, `CanvasSpace` and `SVGSpace`.

The reference gallery (109 examples) shows these one call at a time, and its Highlights are
one-idea sketches: a flock, a Voronoi garden, soft bodies, a flow field, metaballs, Poisson
packing, line crossings, a Tempo dance, an SVG mirror. The set below does not repeat their idea.
Each piece is a finished thing (a toy, a tool, a poster) built from at least three Pts families,
and each leads with a different one, so the set covers the library rather than repeating one
trick:

| Piece | Leads with | Also composes |
|---|---|---|
| Shatter | Voronoi fracture | Path.intersect, Physics bodies, Polygon, Color |
| Kaleidoscope | Group reflect/rotate | Physics particles, Path.intersect, Color |
| Lamplight | Line/Polygon intersections | Path.unite/minusFront, UIDragger, Color |
| Contour atlas | Noise heightfield, marching squares | Curve, Img, Typography, Color |
| Hanging mobile | Physics links and constraints | Group transforms, Curve, Color |
| Stipple still life | Img pixels, weighted Voronoi | Create.sampling, Triangle, Polygon |
| Pen plotter | SVGSpace, Path.divide | Line.intersectPolygon2D, Polygon hit tests |
| Beat poster | Tempo | Typography, Rectangle, Shaping, Color |

**No sound.** Pts's `Sound` needs `audio: true`, and such an example never mounts as a card
(`src/types.ts`), so a sound piece would show a still where every other card moves. Sound is a
deferred idea, not part of this set.

## The stage in fill mode

`shared/stage.ts` sizes reference examples to a fixed box (280 × 200 in a card, at most 760 × 440
in the full view, with caption, readout, hint and control bar beneath). A showcase owns its whole
mount element: about 560 × 320 in a card, up to 1200 × min(78vh, 720px) in the full view, and
340–390 wide on a phone. So `createStage` gains `fill: true`, built on the shared
`createFillFrame(el, root)` in `src/stage/fill.ts` (the D3, Paper.js and Phaser stages use it):

- **The root fills `el`.** `createFillFrame` takes the root out of flow (absolute, inset 0) so
  `el` alone decides the size. The wrapper column, caption, readout, hint and bar are not
  created: `stage.bar` is null, the control factories return null, `say` and `info` do
  nothing. Panes keep their flex layout inside the root, with no border radius and no gap.
- **Sizes follow resizes.** `stage.width` and `stage.height` become getters; in fill mode
  `fill.observe` updates them. Spaces are set up with `resize: true`, so Pts resizes its own
  canvas from the pane and calls each player's `resize`; pieces lay out there (or in `start`)
  from `space.width` / `space.height` / `space.innerBound` (traps.md: the bound is in page
  coordinates). `fill.release()` runs on dispose.
- **Input.** In the full view the root gets `tabindex="0"`, `touch-action: none` (a drag on the
  piece never scrolls the page) and `outline: none`, and is focused on `pointerdown` (a listener
  with the stage signal), so keys reach it. Key listeners go on `stage.root`, never `document`.
  A card's root gets none of these: cards take no input, and a phone must scroll over them.
- **Overlay controls are the piece's own.** A showcase appends its HTML controls to
  `stage.root` (above the panes: z-index 40 and up), styled in its `style.css` and created only
  when `!stage.preview`. Buttons are at least 40px tall; every key shortcut also has an
  on-screen control. Listeners pass `{ signal: stage.signal }`.
- Reference examples keep the non-fill stage untouched. `shared/traps.md` gains a "Showcases"
  section for this mode and for traps found while building; `docs/package-rules.md`'s Pts entry
  gains one sentence on fill mode.

The ghost (`shared/ghost.ts`) works unchanged: it dispatches PointerEvents on the space's
element, which fills the pane.

## Shared rules for every piece

- **Files.** `main.ts` (mount: `createStage(el, ctx, { fill: true })`, the space, players,
  wiring), one or more Pts-using scene/model files, `ui.ts` (overlay controls, full view only),
  `showcase.ts`, `style.css`. Each file ≤ 300 lines with a one-line header comment.
- **Card.** Alive with no input: the ghost or a script drives the same code paths a reader
  would (taps, drags, a turning tube), forever, with lighter settings (fewer particles, coarser
  grids). No listeners, no overlay, no storage, no downloads.
- **Full view.** Opens with the same motion as the card so it is not dead, and the reader takes
  over at the first touch (the ghost steps aside on real input). Every interaction works with
  touch alone: tap, drag, and on-screen buttons for anything a key does.
- **Layout.** Laid out for 340 × 320 (phone card), 390 × 640 (phone full view), 560 × 320 (card)
  and 1200 × 720 (desktop full view), from the space's size, re-laid-out on resize. Overlay
  controls wrap or collapse below 480px wide.
- **Bounded.** Every collection that input or time can grow has a hard cap (bodies, particles,
  stipples, hatch segments, sculpt history); restarting reuses what it can. Expensive geometry
  (booleans, triangulation, contouring) runs on input or once per frame at most, never in a
  per-item loop per frame without a cap.
- **Frame rate.** A mid-range phone holds a smooth frame rate: counts scale with the space's
  area and drop in a card.
- **Look.** Each piece has its own palette and type (Inter from base.css for UI, the piece's
  own choice inside the canvas), deliberate copy, no placeholder text, no debug chrome.
- **Offline test.** `test/pts-offline.test.ts` scans every `.ts` in an example folder: every
  `new CanvasSpace/SVGSpace` is wrapped in `stage.own(...)`, `main.ts` returns `stage.dispose`,
  every `addEventListener` passes a signal, no bare `setTimeout`/`setInterval`/rAF (use
  `stage.every/after/wait/frame` or a player), and an object URL is revoked.
- **Pure logic is tested.** Pts runs in node (no DOM needed for Pt, Group, Op, Path, Create,
  Physics), so each piece's model module that does real geometry gets a
  `test/pts-<slug>.test.ts`: the parts named under each piece below.
- **Docs.** `showcase.ts` lists the vendored docs whose APIs the piece uses (guide chapters
  under `repo/guide/md/`, `repo/docs.md`, the `repo/src/*.ts` files it relied on) and tags with
  the API names.
- **Purity.** Read `packages/pts/docs/` and `node_modules/pts/` only (CLAUDE.md § Purity rule).
  The repo's `demo/`, `study/` and the guide's demo catalogue were never vendored and stay off
  limits.

## The set (eight, two batches of four)

Ordered on the package page by `lead`: shatter, kaleidoscope, lamplight, contour-atlas,
hanging-mobile, stipple-still-life, pen-plotter, beat-poster, then the existing Highlights.
Batch 1 puts its four ahead of the Highlights when it lands; batch 2 inserts its four at their
places in that order.

### Batch 1

1. **`shatter`: Shatter.** A tall window pane in a painted frame, faintly tinted glass with a
   specular band. Tap the glass: a crack pattern grows from the impact. Sites are the impact,
   rings of `Create.radialPts` at growing radii with `Num.random` jitter, and sparse
   `Create.sampling` points further out; `Create.delaunay(sites).voronoi(bound)` gives the cells.
   Every mounted shard near the impact is fractured: each cell is cut to it with
   `Path.intersect([shard, cell])`. Shards whose centroid lies inside a break radius (smaller
   with distance, with some chance) detach and become `Body.fromGroup(shard)` in a Physics
   `World` with gravity (shards are convex, being intersections of convex Voronoi cells with a
   convex pane, which `Body.fromGroup`'s auto-linking needs; the pane stays convex), kicked away from the impact, tumbling and colliding with each other and
   the floor; the rest stay in the frame with crack lines drawn along their edges. Later taps
   fracture what is left. Shards resting on the floor fade and are removed once more than
   about 60 bodies are live (cap). "Reglaze" (and R) slides a fresh pane in. Shards are drawn
   in the glass tint with a bright edge whose strength follows each shard's angle to a fixed
   light, so falling pieces glint. Card: the ghost taps a new point every few seconds and
   reglazes when the pane is mostly gone. Tested: fracturing a square shard covers its area
   (sum of `Polygon.area` of the pieces equals the shard's, within tolerance), and every piece
   lies inside it.

2. **`lamplight`: Lamplight.** A top-down plan of a small gallery: outer walls, two interior
   walls and three plinths (rectangles and one round plinth as a polygon), with six artworks
   hung on the walls. Three lamps (amber, ice blue, rose) are `UIDragger`s tracked by the space.
   Each lamp's light is its visibility polygon: rays cast at every wall vertex angle (± a small
   epsilon) plus a coarse ring, each ray's nearest hit in front of the lamp found with
   `Line.intersectLineWithRay2D(segment, ray)` against the wall segments (`intersectRay2D`
   intersects infinite lines and must not be used; hits behind the origin, t ≤ 0, are dropped),
   the hits sorted by angle. Each polygon is filled with a radial falloff from
   its lamp and blended additively (`form.composite('lighter')`), so overlaps mix colour. The
   union of all lit polygons is `Path.unite`; the floor (the room minus walls and plinths) minus it
   (`Path.minusFront`) is the shadow, drawn hatched, and the readout gives the lit share of the floor from `Polygon.area`
   (holes subtracted). An artwork is lit when a lamp sees its centre (the segment from lamp to
   artwork crosses no wall); lit frames glow, and when all six are lit the plan shows
   "Exhibition ready". Keys 1–3 pick a lamp, arrows move it; on-screen: three lamp chips, "Next
   room" (three seeded layouts). Card: the lamps glide on slow Lissajous paths. Tested: the
   visibility polygon of a lamp in an empty square room is the room; a wall between lamp and an
   artwork leaves it unlit.

3. **`contour-atlas`: Contour atlas.** A topographic map sheet. The terrain is a Float32Array
   heightfield with square cells: the grid takes the space's aspect within a cell budget (about
   6000 cells in the full view, 1300 in a card), and a resize resamples the current field
   bilinearly onto the new grid so sculpting survives; it is seeded from summed octaves of a Pts
   `Noise` (`Create.noisePts` / `noise2D`, mapped from -1..1). A marching-squares pass extracts
   isolines at fixed intervals; segments are joined into polylines and smoothed for display with
   `Curve.catmullRom` (or `Curve.bspline` for closed rings). Hypsometric tint: one colour per
   grid cell from an Oklch ramp (water blues below sea level, greens to ochres to snow above),
   written into an `Img.blank` and drawn scaled up with smoothing under the lines. Every fifth
   contour is an index contour, thicker, labelled with its height along the line, with a gap cut
   under the label sized by `Typography.textWidthEstimator`. Peaks (local maxima) get a spot
   height. Drag to raise ground under a soft brush, "Dig" toggles to lowering; a sea-level slider
   floods the map; "New terrain" reseeds. Contours recompute when the field changes, at most once
   per frame. Card: the ghost sculpts a ridge every few seconds while the sea level breathes.
   Tested: marching squares on a cone gives one closed ring per level, of the expected radius.

4. **`hanging-mobile`: Hanging mobile.** A kinetic sculpture in the spirit of mid-century
   mobiles: a seeded tree of rods (depth 3) hangs from a hook, each leaf holding a flat shape
   (disc, half-moon, teardrop, petal; built with `Polygon.fromCenter`, `Create.radialPts` and
   `Curve`). The whole mobile is one Physics `Body` in a `World` with gravity: each rod is three
   collinear particles (two ends and a pivot) linked stiffly, strings are links from a rod end to
   the child's pivot, each shape's weight is a heavy particle, and the hook particle is locked.
   The mobile's particles have radius 0, so World collisions never jam its own links.
   The generator balances every rod: arm lengths are chosen so the torques of the two subtrees'
   masses cancel. Shapes are drawn rotated with `Group.rotate2D` to hang along their string, and
   the mobile casts a soft offset shadow on the wall. The pointer is wind: its motion pushes
   nearby particles (`addForce`); press a shape to grab it (its particle locked to the pointer
   while held) and let go to set the whole thing swinging. On-screen: "New mobile", a palette
   switch (primaries, pastels, monochrome). Card: procedural gusts keep it turning. Tested: the
   generated tree is balanced (each pivot's torque sums to about zero) and every link length is
   positive.

### Batch 2

5. **`kaleidoscope`: Kaleidoscope.** A chamber of 30–40 translucent coloured glass pieces
   (beads as Physics `Particle`s, shards as small `Body`s) tumbles in a round object cell under
   gravity whose direction turns with the tube. World's own bound is rectangular, so after each
   `world.update` a circle constraint projects every particle (bead or body vertex) back inside the
   cell and damps its outward velocity: drag around the centre to turn it, flick for
   momentum, ← → keys. The mirror view takes the pieces inside one wedge (angle π / m for m
   mirrors), and repeats them 2m times around the
   centre with `Group.rotate2D` and `Group.reflect2D`. Beads are pre-polygonised discs (12
   sides); only pieces whose bounding circle straddles a wedge edge are cut with `Path.intersect`
   (at most the 40 pieces, each a polygon of ≤ 12 points, once per frame), pieces wholly inside
   are used as they are and pieces outside skipped. Drawn with a screen-like blend so overlaps
   brighten. A small inset shows the raw chamber. On-screen: mirror count (3, 4, 6, 8), "New
   glass", and turn buttons. Card: the tube turns slowly on its own. Tested: a point inside the
   wedge maps to 2m images, all at the same distance from the centre.

6. **`stipple-still-life`: Stipple still life.** A still life (fruit, a jug, a cup, a table
   edge) is painted in code into an `Img.blank` with gradients and cast shadows from a movable
   light, at a low resolution. Its darkness is a density map. Stipples (from 500 in a card to
   about 2400 on a large screen, scaled by area) start from `Create.sampling` and relax towards
   the density in relaxation steps: one step is `Create.delaunay(sites).voronoi(bound)` for the
   cells, each cell's weighted centroid the sum over its triangle fan of `Polygon.centroid`
   weighted by area (`Polygon.area`) times the density there, and each site moving part way to
   it. Steps run at most one per frame and stop once the mean movement falls under a threshold
   (settled); moving the light or changing the arrangement restarts them. The site count is
   capped by area and lower when the device reports few cores or a small screen, and a step that
   takes longer than its frame budget lowers the step rate to every other frame. Dots are drawn
   with a radius from the local darkness, in ink on paper. Drag to move the light: the shading
   re-renders and the dots flow into the new shadows. Tap "Arrange" to cycle three
   arrangements; "Cells" shows the Voronoi cells. Card: the light circles slowly. Tested: on a
   uniform density the relaxation leaves sites inside the bound and does not collapse them
   (minimum spacing stays above a floor).

7. **`pen-plotter`: Pen plotter.** A generative poster drawn the way a pen plotter would, in an
   `SVGSpace`. A seeded composition of overlapping primitives (circles, squares, bands,
   triangles from `Polygon.fromCenter`, `Rectangle` and `Create.radialPts`) inside a margin is
   split into faces by `Path.divide`. Each face is hatched: parallel lines at its own angle and
   spacing are cut to the face with `Line.intersectPolygon2D` against each ring, crossings sorted
   along the line, near-duplicates (a line through a vertex hits both edges) merged within an
   epsilon, and paired even-odd, so holes stay empty; hatch lines are offset by half a spacing
   from vertices where that matters; some faces are cross-hatched, some
   left blank. Three inks. The plot animates: strokes appear in plotting order up to the pen's
   travelled length, a pen head marks the nib, and travel moves show as faint dashes while it
   draws. Tap a face (`Polygon.hasIntersectPoint`, outside its holes) to cycle its hatch; it
   replots. On-screen: "New poster", plot speed, "Export SVG" (the space's SVG serialised to a
   Blob download, object URL revoked). Hatch segments have a cap. Card: a poster plots, holds,
   and a new seed begins. Tested: hatching a square with a square hole puts no segment midpoint
   inside the hole and every segment inside the square, including a hatch line that passes
   exactly through a vertex.

8. **`beat-poster`: Beat poster.** A typographic gig poster for an invented night that moves on
   the beat. The sheet is recursively split into rectangles (`Rectangle.halves`,
   `Rectangle.quadrants`, `Rectangle.fromTopLeft`); each word of the bill is set into its cell
   at the size `Typography.fontSizeToBox` gives. A `Tempo` drives it: every bar
   (`tempo.every(4)`) the layout re-splits into a new arrangement and the cells ease to it with
   `Shaping` functions through `progress`; every beat a shape blooms in an accent cell; the
   palette steps through Oklch hues per phrase. Tap the poster four or more times (or press
   Space) to set the tempo from the tap intervals (median of the last few); the BPM is printed
   in the poster. On-screen: "Tap tempo" button, palette chips, hold (freeze the layout).
   Card: plays at 112 BPM. Tested: the tap-tempo estimate from noisy taps around 500 ms gives
   about 120 BPM, and a split never produces a cell smaller than the minimum.

## Building and verification

Batch 1 starts with the stage's fill mode (one commit, Mode A): `pnpm check:pkg pts` and a
`/dev/cards.html?pkg=pts` pass over the reference cards to show they are unchanged. Each piece is
then built by one implementer; pieces in a batch share no files, so they are built in parallel.
Each batch is verified per `docs/showcases.md` § Verifying a batch (check, cards page, screenshots
at 1280 and 390 wide, one scripted touch interaction per piece, a reviewer pass), then committed
and deployed on its own. When the second batch lands, `docs/package-showcase-list.md` marks Pts
`✅ showcases (8)` with the eight names.
