# D3 showcases

Date: 2026-12-19. Mase asked for proper D3 showcases: original pieces that show what the library
can do when its modules are combined, explorable explanations and interactive data stories rather
than one chart type each, not docs ports. They follow the showcase kind (`docs/showcases.md`:
`showcase.ts`, the wide 320px cards, the quality bar, per-batch verification). This doc covers
what is specific to D3: what the set must show, the stage's fill mode, and the twelve pieces.
Mase asked for an overnight run without a verdict between batches, so the forks below were
decided in-session.

## What D3 is good at, and what the set must show

D3 has no chart types. It is about thirty modules that each do one job: selections and the data
join, transitions, scales and axes, shape generators (line, area, arc, pie, stack, link, curves),
layouts (force, hierarchy, chord), geography (projections, paths, spherical shapes and math),
computational geometry (Delaunay, Voronoi, contours, polygons, quadtrees), colour and
interpolators, the behaviours (drag, zoom, brush), and data utilities (array statistics, random,
time, format, dsv). The reference gallery (248 examples) shows them one feature per card.

What that undersells is the reason people reach for D3: a bespoke graphic that explains
something, where a model, a layout and a behaviour work together and the reader learns by
moving things. So every piece here is an explorable explanation or a data story: it has a
subject (how votes become seats, why Greenland looks huge, why one queue is faster), a model in
plain code that the reader changes, and a graphic built from at least four D3 modules that
answers back. No two pieces lead with the same module family.

## Data

No network (`test/d3-offline.test.ts` covers showcases too). Real data comes from what the
gallery already bundles: the docs' RIAA revenue table and Maunga Whau volcano grid
(`shared/data.ts`), and world-atlas (`world()`). Everything else is a model the piece simulates
in code with seeded d3-random (a town, a city's population, a file system, an electorate), and
the piece says so in its own copy. No piece invents real-world statistics: parties, shops,
towns and files are fictional, and facts stated as fact (astronomy, the D'Hondt method, the
Naismith rule, queueing behaviour) come from the model's maths, not from figures typed in.

## Fill mode for the stage

`shared/stage.ts` sizes reference examples to a fixed box (200 tall in a card, 440 in the full
view, with a control bar above). A showcase owns its whole mount element: about 560 × 320 in a
card, up to 1200 × min(78vh, 720px) in the full view. So `createStage` gains `fill: true`, as the
Paper.js stage did:

- `shared/fill.ts` (new): the root sits absolutely (`inset: 0`) inside `el`, which is made
  `position: relative` while mounted, so `el` alone decides the size (a root in flow would set the
  full view's min-height-only element and could never shrink). Before layout it falls back to
  560 × 320. A `ResizeObserver` reports each new non-zero size that differs from the last.
- In fill mode `stage.width`/`stage.height` are getters that follow resizes, `bar` is null (pieces
  draw their own controls inside `root`), the root gets the class `d3-stage-fill` (no radius),
  and `stage.onResize(fn)` registers a layout function called after each change. The card replay
  (rebuild every 6 s when nothing is owned) is off in fill mode: showcases own their timers.
  `stage.canvas()` sizes its canvas from the current size, and in fill mode the stage resizes
  every canvas it made (backing store, CSS size, pixel-ratio transform) before calling the
  `onResize` functions, which redraw (resizing clears a canvas).
- `shared/fonts.ts` (new): `loadFonts()` adds Lora (400, 700, 400 italic) and Inter (variable)
  from the bundled @fontsource files, as fabric's does. Pieces with editorial headlines set
  `font-family: Lora` and await it before measuring text; SVG text that is not measured needs no
  await (it reflows when the face arrives).
- `docs/package-rules.md`'s D3 entry and `shared/traps.md` gain the fill mode and the showcase
  rules below.

## Shared rules for every piece

- **Files.** `main.ts` (mount: `createStage(el, ctx, setup, { fill: true })`, wiring), a pure
  model module or two (no DOM; may import d3's data modules), `view*.ts` files for the drawing,
  `controls.ts` where the piece has HTML controls, `card.ts` for the card's script, `data.ts` for
  authored copy and presets, `style.css` (one block under `[data-example='d3/<slug>']`, no
  `@keyframes`). Each file ≤ 300 lines with a one-line header comment.
- **Layout.** One `layout(width, height)` per piece, called at setup and from `stage.onResize`,
  that positions everything from the current size: a side-by-side composition at ≥ 720px wide
  and a stacked one below (graphic on top, panel beneath, controls wrapping, touch targets ≥ 36px).
  Laid out for 340 × 320 (phone card) up to 1200 × 720. Never fixed numbers for the box.
- **Card.** `stage.preview`: the same graphic, without controls or panels that would not fit,
  driven by a scripted demo (`stage.every` stepping the model, or programmatic behaviour calls:
  `zoom.transform`, `brush.move`, a model setter) that loops forever and resets cleanly. A short
  title line may sit in the card when the graphic alone does not say what it is. No listeners.
- **Input.** d3-drag, d3-zoom and d3-brush handle touch themselves; draggable and zoomable
  surfaces get `touch-action: none` so the browser does not scroll instead. Plain clicks use
  `pointerup`/`click` (work on touch). Hover readouts also appear on tap, since phones have no
  hover. Keys on a focusable root (`tabindex="0"`, focused on pointerdown), never on `document`,
  each with an on-screen equivalent.
- **Bounded.** The DOM is built once and updated through keyed joins whose size is fixed by the
  model (no per-tick appends). Transient marks (pulses, falling dots) come from fixed pools or
  canvas. Every timer, interval and simulation goes through `stage.own`/`stage.every`; window
  listeners are removed in `stage.onCleanup`; observers disconnect.
- **Transitions.** A transition that a newer one on the same element and name interrupts is
  simply dropped by D3, so nothing is tracked per transition. Looping transitions are chained
  with `.on('end', …)` only through the stage, whose teardown interrupts every transition under
  the root.
- **Look.** Dark surface (`var(--bg-surface)`), one palette per piece chosen for its subject,
  Inter for UI and numbers (tabular figures), Lora for headlines where the piece has prose.
  Copy is short, original, and part of the design: a headline, one or two sentences of
  explanation that change with the state, live numbers. No debug chrome, no placeholder text.
- **Pure logic is tested.** Each model module has a `test/d3-<slug>.test.ts`.
- **Docs.** `showcase.ts` lists the vendored docs files (`repo/docs/d3-*/…md`) whose APIs the
  piece uses, and tags with the docs' API names; `test/d3-citations.test.ts` checks them as it does
  for reference examples.

## The set (twelve, three batches of four)

Ordered on the package page by `lead`: true-size, votes-to-seats, outbreak, daylight,
record-money, coffee-catchment, crater-trail, margin-of-error, checkout-lines, small-world,
disk-map, palette-lab.

### Batch 1

1. **`votes-to-seats`: how votes become seats.** A fictional country elects a 200-seat parliament
   from seven fictional parties (names and colours in `data.ts`). The vote is a horizontal stacked
   bar of shares: drag a divider between two parties to move votes between them (d3-drag). The
   country is cut into districts (a District size control: one national district of 200 seats,
   then 13 districts of uneven size like a real map, then 40 districts of 5, then 200 single-seat
   districts), each with its own seeded variation around the national shares (`randomNormal`
   with `randomLcg`). The method switch picks D'Hondt, Sainte-Laguë or largest remainder (Hare).
   Seats fill a hemicycle of 200 dots in rows (positions computed in the model), each dot keyed
   by seat number and coloured by party, so a change sends seats across the chamber with a
   staggered transition (colours interpolated in HCL). Beside it: seats minus votes per party as
   a diverging bar chart, and the Gallagher index as a live number with one sentence that names
   who gains. The districts are a strip of tiles under the chamber, one per district coloured by
   its seats (1, 13 or 40 tiles; at 200 single-seat districts a 20 × 10 grid of small cells
   coloured by winner, all one keyed join). Tapping a district tile opens its quotient table (the divisors × parties grid with
   winning cells lit), so the method is visible, not just its result. Card: dividers and district
   size change on a script every 2.5 s. Modules: drag, shape (arc for the chamber's outline),
   scale (band, linear, ordinal), transition, interpolate, random, array, format.
   Model `apportion.ts` (the three methods, ties broken by votes then by party order),
   `chamber.ts` (hemicycle seat positions), `districts.ts` (district sizes and seeded votes).
   Tested: known worked examples for each method, seats sum to the magnitude, single-seat
   districts give first past the post, positions count and stay inside the half disc.

2. **`true-size`: why Greenland looks the size of Africa.** A Mercator world (SVG, clipped at
   ±84°). Pick up any country and drag it: it keeps its true size and shape on the sphere, so on
   the map it swells toward the poles and shrinks toward the equator. The drag rotates the
   country's geometry on the sphere (`geoRotation`) so its centroid follows the pointer's
   `projection.invert`; a ghost of its home outline stays behind. A Tissot toggle draws equal
   circles (`geoCircle`, 500 km radius) on a 30° grid, so the distortion is visible everywhere at
   once. A projection switch morphs between Mercator, Equal Earth and orthographic with a
   transition on a `geoProjectionMutator` whose raw projection interpolates the two raws, so
   moved countries keep their places. An interpolated raw has no `invert`, so dragging and
   tapping work only at rest (input is ignored while a morph runs), and orthographic's back-face
   `clipAngle(90)` is set when a morph into it ends and removed when a morph out of it starts.
   A panel names the country, its true area (`geoArea` × R²,
   `format`), and how much larger it looks here than at the equator. Chips for Greenland,
   Russia, Canada, Australia, Brazil and Finland jump straight to a
   comparison; Reset sends every country home with a transition. Card: Greenland slides to the
   equator and back over Africa, then the Tissot circles fade in and the map morphs to Equal
   Earth, on a loop. Modules: geo (projection, mutator, rotation, centroid, area, circle,
   graticule, path), drag, transition, timer, interpolate, format. Model `move.ts` (rotate a
   feature so its centroid lands on a target lon/lat, apparent-size ratio). Tested: area is
   preserved by the move, the centroid lands within 0.5° of the target, rings stay clockwise.

3. **`outbreak`: herd immunity in a town of 300.** A fictional town of 300 people in households
   and workplaces, as a contact network (seeded) laid out by a force simulation (link,
   many-body, collide, x/y toward neighbourhood centres). Each day (an interval) the infected
   pass the disease along each contact with a probability set by a Contagiousness control (shown
   as R₀), and recover after a fixed course. Vaccinate: a Coverage control vaccinates a seeded
   random share, and tapping a person (`simulation.find`) toggles them by hand. Tap Start, or
   tap a person, to set patient zero. Under the town, a stacked area chart of susceptible,
   infected, recovered and vaccinated by day (stack, area, step curve, axis) grows as the days
   pass, with the herd-immunity threshold 1 − 1/R₀ drawn as a line across it and a sentence that
   says whether this run stayed under it. Infections pulse along the link that carried them
   (pooled). Card: a run at 40% coverage, then one at 75%, repeating. Modules: force, random,
   shape (stack, area, curves), scale, axis, transition, timer, format. Model `town.ts`
   (households and workplaces → links) and `sir.ts` (one deterministic day step from an RNG).
   Tested: deterministic for a seed, vaccinated never infected, counts conserved each day, an
   outbreak with R₀ < 1 dies out on the test seed.

4. **`record-money`: fifty years of paying for music.** The docs' RIAA table (US recorded music
   revenue by format, 1973–2018, inflation-adjusted) told as a scrolling story inside the piece's
   own scroller (the page never scrolls the piece's chapters): a sticky chart and chapter cards
   that step it through views. Chapters: the total as one line; the total split into format
   groups as a stacked area (vinyl, tape, disc, download, streaming, other); the same as shares
   (`stackOffsetExpand`), where each format is seen replacing the last; the 1999 peak; the fall
   to 2014, with the loss as a number; streaming's return. Changing chapter transitions the
   areas between offsets and the axes between domains. The last chapter is free exploration:
   a brushable overview strip under the chart zooms the years, and moving over the chart (or
   tapping) shows the year's breakdown (`bisector`). Chapter dots let a reader jump. Card:
   the chapters advance every 3 s. Modules: dsv (through `riaa()`), array (rollup, group,
   bisector, max), shape (stack, offsets, area, line, curves), scale (time, linear, ordinal),
   axis, transition, brush, time-format, format. Model `story.ts` (rows → per-year series per
   group, chapter definitions, peak and trough). Tested: series sum to the yearly total, the
   peak year is the maximum, every chapter names a known view.

### Batch 2

5. **`margin-of-error`: what a poll can and cannot tell you.** A fictional city of 10,000
   voters drawn as a canvas of dots, a set share of them (True share control) for a proposal.
   Poll takes a random sample of n (Sample size control, log scale 10 to 2,000): the sampled
   dots flash, and the poll's result drops as a dot into a dot-plot histogram of all polls so far
   (`bin`), which slowly takes the bell shape. Each poll's 95% interval joins a strip of interval
   lines beside the truth, and the ones that miss it turn red: about one in twenty. Poll ×1,
   Poll ×100 and Reset; the margin of error is stated as a live number and the sentence says how
   n moves it (one over the square root). Card: polls at n = 100 then n = 1,000, repeating.
   Modules: random (seeded, `shuffler`), array (bin, mean, deviation), scale (log, linear),
   axis, transition, timer, format. Model `poll.ts`. Tested: interval width shrinks with √n,
   a large batch of polls covers the truth near 95% on the test seed, bins stack correctly.

6. **`coffee-catchment`: where to open a coffee shop.** A fictional city's population (seeded
   clusters) drawn as filled density contours (`contourDensity`, a sequential scheme). Five
   rival shops and yours; each customer walks to the nearest shop, so each shop's market is its
   Voronoi cell, filled lightly in its colour, and the number of residents in it (found with
   `delaunay.find`) is its score. Drag your shop and watch your cell and score change; a heat
   toggle shows the score you would get at every spot (contours over a sampled grid), so the
   best corner is visible. Next round lets every rival move to its own best spot in turn, and
   after a few rounds the shops crowd together in the middle, which is Hotelling's law, and the
   sentence says so. Card: rounds play out from a scattered start, repeating. Modules: delaunay
   (voronoi, find, update, renderCell), contour (density, contours), polygon (area, centroid),
   scale-chromatic, drag, transition, format. Model `market.ts` (residents per shop, best
   response on a grid). Tested: shares sum to the population, best response never lowers a shop's
   score, deterministic for a seed.

7. **`daylight`: why we have seasons.** An orthographic globe lit by the sun for a chosen date
   and time: night is the hemisphere around the antisolar point (`geoCircle` radius 90°), with
   civil, nautical and astronomical twilight as softer bands (84°, 78°, 72°), over land and a
   graticule. Drag to turn the globe. Date and time-of-day sliders, and a play button that runs
   a year at a fixed hour or a day at a fixed date. A pin (tap the globe to move it, via
   `projection.invert`; default 62°N 25.7°E) gives its sunrise, sunset and day length
   (`timeFormat`). Beside the globe, a heat map of day length over latitude × day of year
   (sequential scale), the pin's latitude as a curve over it and the current date as a line; tap
   the heat map to set date and latitude. Card: a year in daylight at noon UTC, then a day,
   repeating. Modules: geo (orthographic, circle, path, graticule, rotate, invert), drag, time,
   time-format, scale (sequential, linear, time), shape (line), timer, format. Model `sun.ts`
   (solar declination, subsolar point, day length by latitude and date). Tested: equinox ≈ 12 h
   everywhere, midsummer 24 h above the Arctic Circle, the subsolar latitude stays within ±23.5°.

8. **`crater-trail`: plan a walk over a volcano.** Maunga Whau's height grid (10 m cells) as a
   terraced contour map with hypsometric tints (contours, `geoIdentity` path,
   scale-sequential), zoomable and pannable (d3-zoom). Tap to add waypoints, drag them to move,
   tap one to remove it; the route between them is a smooth curve (`curveCatmullRom`) sampled
   every few metres over bilinear-interpolated heights. Below, its elevation profile as an area
   chart, with distance, ascent, descent, steepest grade and a walking time by Naismith's rule;
   moving over the profile (or tapping it) puts a walker on the map (`bisector`), and brushing
   the profile lights that stretch of the route. Presets: crater rim, straight up, gentle
   spiral. Card: the rim route draws itself and the walker travels it with the profile cursor,
   then a zoom in and out. Modules: contour, geo (path, identity), scale-chromatic, zoom, drag,
   brush, shape (line, area, curves), array (bisector, extent), format, transition. Model
   `terrain.ts` (bilinear height, route sampling, stats, Naismith). Tested: bilinear exact on
   grid points, flat route has zero ascent, Naismith adds an hour per 600 m climbed.

### Batch 3

9. **`small-world`: six degrees in a ring.** Sixty people in a ring, each knowing their four
   nearest neighbours. A Rewiring control (log scale, 0.0001 to 1) moves each link to a random
   person with that probability (seeded, so the network changes smoothly as it rises). Drawn as a
   circle with links as quadratic curves (`d3.path().quadraticCurveTo`) whose control point is
   pulled toward the centre in proportion to the chord's length, so shortcuts arc through the
   middle; by toggle, as a force layout with straight links. Beside it, the classic chart: average separation and clustering,
   each relative to the ring's, against rewiring on a log axis, precomputed over an ensemble,
   with the current network's dot on it. The point it explains: a few shortcuts collapse the
   separation while the clustering hardly moves. Tap two people to light the shortest chain
   between them and count its steps. Card: rewiring sweeps up and back with a path lit.
   Modules: force, shape (link, line, curves), scale (log, linear), axis, transition, random,
   array, format. Model `graph.ts` (ring lattice, rewiring, BFS path, average path length,
   clustering coefficient). Tested: the lattice's clustering is 0.5 for k = 4, path finding
   gives shortest paths, rewiring keeps the edge count.

10. **`checkout-lines`: why one queue is faster.** Two identical supermarkets with the same
    customers arriving (seeded exponential arrivals, log-normal basket sizes): one has a line per
    till where each customer joins the shortest line, the other a single snake queue that feeds
    the next free till. Customers are dots that walk, queue and leave (a timer moves them; a pool
    sized by the model's maximum occupancy). Controls: tills (2 to 6), busyness (utilisation
    40–98%), speed. Below, each shop's waiting times as a running histogram and a rolling mean
    line, side by side, and the sentence states the difference, plus how waits rise sharply as
    the shop nears full. Card: a busy afternoon at 85%, repeating. Modules: random
    (exponential, logNormal, seeded), timer, array (bin, mean, quantile), scale, axis, shape
    (line, area), transition, ease, format. Model `queue.ts` (a deterministic discrete-event
    simulation of both shops from one arrival list). Tested: deterministic, every customer is
    served once, customers are served in arrival order in the single queue, mean wait rises with
    utilisation on the test seed.

11. **`disk-map`: where did my disk space go.** A disk usage explorer over a fictional laptop's
    file system (seeded, about 3,000 files in plausible folders, a few huge ones). A zoomable
    sunburst (partition, arc) with arc tweens, or by toggle a treemap (squarify) that zooms into a
    folder with a transition; a breadcrumb; the largest items in the current folder as a list
    (sorted with `d3.sort`), sizes formatted in bytes; colour by file kind (ordinal). Delete
    moves an item to a trash list and the layout re-flows with a transition; Undo restores it.
    A search box lights every match. The marks are a keyed join (by path) over the nodes in the
    current zoom's visible depth (at most three rings), so the DOM is bounded by the file count
    and deletes remove their marks. Card: zooms into a heavy folder and out, a delete and undo.
    Modules: hierarchy (hierarchy, sum, sort, partition, treemap), shape (arc), interpolate,
    transition, scale, selection join, format. Model `fs.ts` (deterministic generator) and
    `tree.ts` (delete/restore keeping the totals). Tested: determinism, sizes sum up the tree,
    delete then restore gives the original tree.

12. **`palette-lab`: design a colour scale that reads.** Drag control points for a sequential or
    diverging scale on an HCL hue–chroma disc and a lightness rail; pick the interpolation space
    (RGB, HSL, Lab, HCL, cubehelix) and gamma. The ramp shows the result; a chart plots its
    perceived lightness (Lab L*) along the ramp, so a non-monotonic or flat ramp shows itself; a
    colour-vision preview row simulates protanopia, deuteranopia and tritanopia; contrast
    against the background is listed per stop. A live preview applies the scale to a world map
    choropleth of a smooth made-up field (latitude and noise, stated as such) and to the volcano
    heights. Presets start from d3-scale-chromatic schemes. The scale's code is shown as text
    that a reader can copy. Card: control points drift and the space cycles. Modules: color,
    interpolate, scale (sequential, diverging), scale-chromatic, drag, geo (path, Equal Earth),
    shape (line), format. Model `vision.ts` (colour-vision simulation, contrast ratio, lightness
    profile). Tested: contrast of black on white is 21, a grey stays grey under every simulation,
    the lightness profile of a grey ramp is monotonic.

## Verifying and landing

Per batch, as `docs/showcases.md` § Verifying a batch says: `pnpm check:pkg d3`;
`/dev/cards.html?pkg=d3&slugs=<batch>` OK and no CLEANUP-THROW; screenshots of each full view at
1280 and 390 wide; one interaction per piece with touch emulation on, checked by its visible
effect; a reviewer reads the batch; commit and deploy the batch on its own. One dev server and one
browser slot, since another builder shares the box. `lead` lands in `package.ts` with batch 3,
once every slug exists. After the last batch, `docs/package-showcase-list.md` marks D3
`✅ showcases (12)`.
