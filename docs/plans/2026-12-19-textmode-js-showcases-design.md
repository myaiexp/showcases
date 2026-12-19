# textmode.js showcases

Date: 2026-12-19. Mase asked for proper textmode.js showcases: original ASCII scenes, games and
type-driven demos that show what the library can do when its parts are combined, not docs ports.
They follow the showcase kind (`docs/showcases.md`: `showcase.ts`, the wide 320px cards, the
quality bar, per-batch verification). This doc covers what is specific to textmode.js: what the
set must show, the stage's fill mode and input helper, and the twelve pieces. Batches land
without a verdict between them, so the forks below were decided in-session.

## What textmode.js is good at, and what the set must show

textmode.js draws into a grid of character cells on WebGL2. Every cell holds a glyph, a glyph
colour and a cell colour, and a p5-style API fills cells: 2D primitives and custom shapes, 3D
primitives (box, sphere, torus, cone, cylinder, ellipsoid) with cameras (direct calls and camera
objects, perspective and ortho) and ambient and point lights that shade 2D cells as well as 3D
ones, `print()` with alignment and BBCode-style markup, glyph ramps, seeded random streams,
noise, vectors and easing. On the GPU side: layers with their own grid, font, blend mode,
opacity, offset and filter queue; framebuffers for offscreen and ping-pong passes; material
shaders that write glyph, colour and cell colour as three render targets; media sources
(images, videos, live canvas textures) converted to cells with ramps and colour modes, and custom
conversion strategies (`t.conversions.register`). Input covers mouse, touch lifecycle and
gestures (tap, double tap, long press, swipe, pinch, rotate) and gamepads. Fonts and bitmap
tilesets load at run time and grids can be fixed (`grid.cols/rows`). Two official add-ons are
installed and vendored here: textmode.filters.js (18 built-in filters plus custom
GLSL filters, per layer or global) and textmode.figlet.js (FIGfont banners with layout modes,
wrapping and per-cell colour resolvers).

The reference gallery (134 examples) shows these one call at a time, and its Highlights are
one-idea sketches: a shader plasma, a lit torus, a canvas converted live, parallax font layers, a
CRT monitor, a warp tunnel, click ripples, a noise weather map, an arrow flock, glyph rain and a
terminal dashboard. The set below repeats none of those ideas. Each piece is a finished thing (a
game, a scene, a tool, a sign) built from at least three textmode families, and each leads with a
different one:

| Piece | Kind | Leads with | Also composes |
|---|---|---|---|
| Undercroft | game | point lights on 2D cells, seeded streams | layers, print markup, FIGlet, swipe/tap |
| Night city | scene | material shader on 3D boxes, camera objects | point lights, pinch/rotate gestures, layers, bloom |
| Marquee | type | FIGlet with colour resolvers | layers + blend, layer bloom, print, wrap/fit |
| Engraver | type | custom conversion strategy on a live canvas | createTexture, colour modes, filters |
| Canyon run | game | 3D primitives in motion, chase camera | lights, filters, gamepad, FIGlet, layers |
| Incense | scene | framebuffer ping-pong with material shaders | glyph packing, layers + blend, finalDraw filters |
| Sonar | game | layers with blend modes and filter queues | glyph ramps, noise, long press, markup HUD |
| Teletext | type | bitmap tileset built in code, fixed grid | layers with different glyph sources, markup |
| Aquarium | scene | vectors and steering, glyph transforms | layers, caustics shader, noise, lights at night |
| ANSI studio | tool | drawing primitives as editor tools, fixed grid | layers, markup, glyph picker |
| Bonsai | scene | glyph choice from geometry, glyph ramps | easing, noise wind, charRotation, layers |
| Rime | game | swipe gestures, seeded generation | easing, FIGlet, layers, noise shimmer |

**No sound.** A sound piece needs `audio: true`, and such an example never mounts as a card.

## The stage in fill mode

`shared/stage.ts` sizes reference examples to a fixed pane (card 280 × 200; full view at most
720 × 440, with caption, hint and control bar beneath). A showcase owns its whole mount element:
about 560 × 320 in a card, up to 1200 × min(78vh, 720px) in the full view, and 340–390 wide on a
phone. So `createStage` gains `fill: true`, built on `createFillFrame(el, root)` from
`src/stage/fill.ts` like the Pts, D3, Paper.js, Phaser and css-doodle stages:

- **The root fills `el`.** No wrapper column, caption, hint or bar: `stage.bar` is null, the
  control factories return null, `say` does nothing. The canvas fills the root.
- **Sizes follow resizes.** `stage.size` is read when the sketch is created
  (`textmode.create({ ...stage.size, … })`); in fill mode its `width`/`height` are the fill
  frame's. On a resize the stage calls `t.resizeCanvas(w, h)` on every owned sketch with the
  logical size, then runs callbacks registered with `stage.onResize(fn)`. The grid follows the
  canvas, so pieces lay out from `t.grid.cols/rows` (each frame, or in `onResize`). If
  `resizeCanvas` with `pixelDensity > 1` turns out to change the CSS size (traps.md has the
  runtime `pixelDensity()` trap), the stage pins the canvas's CSS size to the root, as
  `examples/pixel-density` does.
- **Input.** In the full view the root gets `tabindex="0"`, `outline: none` and focus on
  `pointerdown` (listener with the stage signal). textmode sets `touch-action: none` on its
  canvas itself, so a drag on the piece never scrolls the page. **Keys go on `stage.root`**
  (`keydown` with `{ signal: stage.signal }`), never `t.keyPressed`/`keyReleased` or
  `t.isKeyPressed`: textmode's key listeners are on `window`, so every mounted sketch would
  hear the gallery's search box. Every key shortcut also has an on-screen control.
- **`stage.pointer(t, { down, move, up })`.** textmode's touch handlers call `preventDefault`
  and suppress mouse events for 600 ms after a touch, so a touch never reaches
  `mousePressed`/`mouseDragged`. The helper registers both families: `mousePressed` →
  `down`, `mouseDragged` → `move` (and `mouseMoved` when `hover: true` is passed),
  `mouseReleased` → `up`, `touchStarted` → `down`, `touchMoved` → `move`,
  `touchEnded`/`touchCancelled` → `up`, following only the first touch. Each callback gets
  `{ x, y, kind: 'mouse' | 'touch' }` in centred grid coordinates of the input grid
  (`t.inputGrid`, topmost layer by default). Gestures (tap, swipe, pinch, rotateGesture,
  longPress) are registered by the pieces themselves; a piece that uses a touch gesture gives
  mouse users an equivalent (click, drag, wheel or a button).
- **Overlay controls are the piece's own.** A showcase appends its HTML controls to
  `stage.root` (above the canvas, z-index 40 and up), styled in its `style.css` and created only
  when `!stage.preview`. Buttons are at least 40px tall. Listeners pass `{ signal: stage.signal }`.
- **The ghost** (`stage.ghost(t, …)`) works unchanged in cards: it sends mouse events to the
  canvas, which reach `stage.pointer`'s mouse side.
- Reference examples keep the non-fill stage untouched. `shared/traps.md` gains a "Showcases"
  section; `docs/package-rules.md`'s textmode.js entry gains one sentence on fill mode.

## Shared rules for every piece

- **Files.** `main.ts` (mount: `createStage(el, ctx, { fill: true })`, the sketch, wiring), one
  or more scene/model files, `ui.ts` (overlay controls, full view only) where the piece has
  controls, `showcase.ts`, `style.css`. Each file ≤ 300 lines with a one-line header comment.
- **One sketch.** Each piece is one `stage.own(textmode.create({ ...stage.size, … }))`, so one
  WebGL context; extra passes are layers and framebuffers inside it.
- **Card.** Alive with no input: the ghost or an autopilot drives the same code paths a reader
  would (moves, taps, drags), forever, with lighter settings (larger cells, fewer entities).
  No overlay, no storage, no downloads, no key listeners.
- **Full view.** Opens with the same motion as the card so it is not dead, and the reader takes
  over at the first input (the autopilot steps aside, and returns after a long idle where the
  piece says so). Every interaction works by touch alone: tap, drag, the piece's gestures, and
  on-screen buttons for anything a key does.
- **Layout.** Laid out for 340 × 320 (phone card), 390 × 640 (phone full view), 560 × 320 (card)
  and 1200 × 720 (desktop full view), from `t.grid`, re-laid-out on resize. Font size scales
  with the stage (cells about 8–10px in a card, 12–20px in the full view) so a phone gets a
  legible grid. Overlay controls wrap or collapse below 480px wide.
- **Bounded.** Every collection that input or time can grow has a hard cap (monsters,
  particles, food, smoke sources, undo history, recycled terrain segments); restarting reuses
  what it can. At most five point lights per frame (the library ignores the rest).
- **Frame rate.** A mid-range phone holds a smooth frame rate: per-cell CPU loops only over the
  visible grid, cell counts fall in a card, heavy work in shaders.
- **Glyphs.** Without a loaded font, every glyph literal comes from the default font
  (code page 437, `DEFAULT_FONT_EXTRA` in `test/textmode-js-offline.test.ts`), and traps.md's
  look-before-use list applies (`█` and `░` hold UrsaFont artwork; `·` renders garbled; colours
  are hex strings or numbers, never names or `hsl(...)` strings).
- **Look.** Each piece has its own palette and type (Inter from base.css for overlay UI),
  deliberate copy (invented names, no placeholder text), no debug chrome.
- **Offline and cleanup.** `test/textmode-js-offline.test.ts` already scans every `.ts` in an
  example folder: no URLs or network, `stage.own` around every `textmode.create`, no bare
  rAF/timers, `main.ts` returns `stage.dispose`, loaders take `data:` or bundled imports. A new
  `test/textmode-js-showcases.test.ts` adds, for showcase folders: `main.ts` passes
  `fill: true`; every `addEventListener` passes a signal; no listener on `window` or
  `document`; no `t.keyPressed`/`keyReleased`/`keyTyped`/`isKeyPressed`; downloads revoke their
  object URL.
- **Pure logic is tested.** Each piece whose model does real work outside the GPU (generators,
  solvers, field of view, flood fill, encoders) keeps it in a DOM-free module with a
  `test/textmode-js-<slug>.test.ts` covering the parts named under the piece below.
- **Docs.** `showcase.ts` lists the vendored docs whose APIs the piece uses (keys of
  `packages/textmode-js/docs/MANIFEST.json`: the guide chapters under `repo/docs/` and the API
  pages under `repo/api/`) and tags the API names.
- **Purity.** Read `packages/textmode-js/docs/` and `node_modules/textmode.js/`,
  `node_modules/textmode.filters.js/`, `node_modules/textmode.figlet.js/` only. The docs repo's
  `docs/examples/`, the textmode.art gallery and the synth add-on were never vendored and stay
  off limits. `shared/figfont.ts` builds FIGfonts in code; `shared/core-tileset.ts` shows how a
  tileset is drawn in code and loaded from a data URL.

## The set (twelve, three batches of four)

Ordered on the package page by `lead`, in the order below, ahead of the existing Highlights.
Each batch adds its four at their places in that order.

### Batch 1

1. **`undercroft`: Undercroft.** A small torch-lit dungeon crawl. Each floor is generated from a
   seeded random stream (rooms joined by corridors, doors, braziers, gold, a stair down, three to
   six wanderers: rats, ghouls, slimes as `r`, `g`, `s`) on a map larger than the view; the view
   follows the player (`☺`) with translate. Field of view is recursive shadowcasting on the CPU;
   seen cells are drawn lit, remembered cells dim and cold, unknown cells empty. Lighting is the
   library's: a low cold `ambientLight`, a warm `pointLight` at the player whose strength
   flickers with `noise`, and point lights at up to four visible braziers (five lights in all),
   with `lightFalloff` so light pools around them. Point lights sit a few cells above the
   plane (z > 0) so they shade flat cells, and lights are set inside the base layer's draw
   callback each frame (lighting is frame-scoped per layer). Wanderers move when the player moves, chase
   once they see the player, and fight by bumping; the player has HP, gold and a depth. A HUD
   layer with a smaller font prints status with markup (`[fg=#…]` hearts, gold) and a message
   log of the last three events. Taking the stair shows the next depth as a FIGlet banner that
   fades out; death shows a FIGlet "REST HERE" with the score and "Descend again". Input: tap or
   click a cell to walk there one step per tick along a BFS path (stops when a wanderer comes
   into view), swipe or arrow keys/WASD for a single step, on-screen d-pad in the full view on
   touch-sized screens. Card: an autopilot explores (walks to the nearest unexplored frontier,
   then the stair) at a lower frame rate. Tested: every floor of 20 seeds is connected (a flood
   fill from the start reaches every floor cell and the stair); field of view does not see
   through walls and sees a whole convex room from inside.

2. **`night-city`: Night city.** A city block at night in 3D ASCII. A seeded layout of lots on a
   street grid, each holding a tower (box, sometimes a setback tier or a cylinder top) whose
   height comes from `noise`. Towers are drawn with a material shader that writes the facade per
   cell: window rows and columns from the box face's UVs, each window lit (warm `#` or `=` on a
   yellow, cyan or pink cell) or dark (`.`) from a hash of building id and window, with a
   uniform `u_hour` turning windows off as the night goes on. (If box faces turn out to carry no
   usable UVs, the shader builds the facade from `v_worldPosition` and `v_normal`, which the
   instanced vertex stage also passes.) Streets get cars: four point lights (headlights moving along the
   streets) plus a cold moon light, and cars drawn as short glowing boxes. Camera objects: an
   orbiting aerial camera the reader drags (horizontal drag orbits, vertical tilts), pinch or
   wheel zooms, `rotateGesture` spins, and "Views" eases between three cameras (aerial orbit,
   rooftop, street level) with the library's easing. A rain layer (smaller font, additive,
   falling `/` and `,` strokes, on or off) sits over it, and a global bloom plus vignette
   finishes it. Overlay: Views, Rain, a "Late" slider for `u_hour`, "New block" reseeds. Card: a
   slow orbit at a coarse grid with rain. Tested: lots never overlap and stay inside the block;
   heights stay within range; the same seed gives the same city.

3. **`marquee`: Marquee.** A cinema marquee sign. The title is FIGlet text in a bulb font built
   in code (each FIGcharacter drawn from a 5 × 7 bitmap with `o` for bulbs, so every letter is a
   pattern of bulbs; `shared/figfont.ts` builds valid fonts) and a small plain font for the
   lines above and below ("NOW SHOWING", times). Each bulb's colour comes from a `charColor`
   resolver over `FigTextCellContext` (`subRow`, `subCol`, `inputIndex`, `lineIndex`) and time,
   so the patterns are per-cell: chase, sparkle, wave, flash-on-change and "spell" (letters light
   one by one). The sign is layered: a base layer with the sign box (a dark red panel, a gold
   trim made of box-drawing glyphs, a border of chasing bulbs), a bulb layer composited with
   `BLEND_ADDITIVE` and a layer `bloom` filter so lit bulbs glow, and a bulb that the reader
   taps flickers and dies until "Fix bulbs". The title fits itself: `figTextWidth` decides
   between the large font, the large font wrapped by word within `maxCols`, and the small font.
   Overlay: a title input (letters, digits, basic punctuation; the font has the required
   FIGfont code points), pattern chips, a colour chip set (warm white, gold, red and white,
   neon pink). Card: cycles through invented film titles with the spell pattern. Tested: the
   bulb font parses and every required code point exists; the fitting function picks the large
   font for a short title, wraps a long one and falls to the small font when even one word is too
   wide.

4. **`engraver`: Engraver.** A live engraving press. A scene is painted each frame on a hidden
   2D canvas (three scenes: a lighthouse on a headland with a turning beam and swell, a mountain
   lake with a moving sun and reflection, a still life of a jug and pears under a lamp), and
   `t.createTexture(canvas)` turns it into cells through a custom conversion registered with
   `t.conversions.register`: its fragment shader takes a Sobel gradient of the source, and where
   the edge is strong picks a line glyph by gradient direction (`-`, `/`, `|`, `\`), while flat
   areas get hatching whose glyph follows tone and a diagonal position pattern, so the result
   reads as an etching rather than a brightness ramp. The reader drags a split handle across the
   sheet: left of it the same texture is shown in the built-in `brightness` mode, right of it in
   the engraving mode (two sources of the one canvas, each drawn and offset to its side). Drag on
   the sheet itself moves the scene's light (beam angle, sun, lamp). Inks: black on cream,
   sepia, banknote green, blue (fixed colour modes) or "Colour" (sampled). The page gets a soft
   `vignette` and `filmGrain` in `finalDraw`. Overlay: scene chips, ink chips, an edge-strength
   slider. Card: the split sweeps back and forth over the lighthouse. The engraving shader is checked by
   eye at both screen sizes; the piece has no DOM-free logic worth a unit test, so it has none.

### Batch 2

5. **`canyon-run`: Canyon run.** A 3D flight game through a desert canyon. The canyon is a
   ring buffer of segments ahead of the ship: walls of stacked boxes whose offsets follow a
   seeded `noise` path, rock pillars (cylinders and cones) in the corridor, and rings (tori) to
   fly through. The ship is a few primitives (cone nose, box wings) banking with its turn. A
   camera object chases it with easing. Light: a warm low sun (point light far off), ambient sky,
   and the ship's own light. Speed rises with distance; `chromaticAberration` strength follows
   speed, a ring pass flashes `bloom`, a crash flashes `glitch` and shows a FIGlet "WRECKED" with
   the distance and rings. Input: drag or touch steers relative to the press point, arrows/WASD,
   and a gamepad's left stick (polled each frame). A HUD layer prints distance, rings and speed.
   Overlay: Pause, Restart. Card: an autopilot steers for the rings. Tested: for 20 seeds every
   segment leaves a gap wider than the ship between walls and pillars; rings sit inside the
   corridor.

6. **`incense`: Incense.** Smoke rising from incense sticks in a dark room. Two grid-sized
   framebuffers ping-pong: each frame a material shader pass reads the previous buffer's
   textures (density in a colour channel), advects it upward along a curl of noise, spreads and
   decays it, adds the sources (the glowing tips, and the reader's drag, whose velocity becomes
   wind), and writes the next buffer. A display pass maps density to glyphs (indices looked up in
   `t.font.characters` and packed into `o_character`) and colours (ember orange at the tip to
   blue-grey smoke) on a smoke layer composited with `BLEND_SCREEN` over a base layer that draws
   the room: a low table, a bowl of sand, the sticks, printed glyphs. `finalDraw` adds vignette
   and film grain. Taps on the bowl light another stick (up to three); "Air" toggles a slow
   draught; three blends (sandalwood amber, jasmine blue, cedar green). 8-bit buffers lose small
   densities, so the decay is dithered (a hash per cell and frame decides whether the last unit
   rounds down). A resize recreates both framebuffers at the new grid size and the smoke starts
   over. Card: one stick and a ghost wafting through the plume. Tested: a CPU mirror of the
   dithered decay step (a pure function the shader's constants are taken from) takes any 8-bit
   density to zero in a bounded number of steps and keeps the mean decay rate within 5% of the
   nominal one; the glyph-index lookup maps a ramp to valid indices of the font.

7. **`sonar`: Sonar.** A submarine's sonar display, played as a search. A seeded seabed
   (noise ridges and trenches) holds three wrecks and a few moving contacts (whales, a school).
   The scope draws only echoes: each cell has an echo value that the rotating sweep refreshes
   from the seabed under it and that decays between passes, drawn through a glyph ramp in
   phosphor green. Layers: the echo layer, a sweep layer (the beam and its fading wedge,
   `BLEND_ADDITIVE`), a HUD layer printing bearing, depth, pings left and contacts with markup;
   global `scanlines`, `bloom` and `vignette`. A tap sends a ping: a ring expands from the sub and
   lights everything it crosses brightly (twelve pings per dive). Drag steers the sub so the map
   scrolls under the scope. Holding still on an echo marks it. One press is arbitrated by
   `stage.pointer` alone (no `tap`/`longPress` handlers, so nothing fires twice): moving more
   than 1.5 cells from the press point makes it a drag and it never pings or marks; held still
   for 450 ms it marks (a ring fills round the finger while held) and its release does nothing;
   released still before that it pings. The same rule serves the mouse. A "Ping" button does
   the same as a tap; Space pings too. A mark: a wreck marked
   within range is confirmed with a burst and a log line; three confirmed wrecks end the dive
   with a printed summary panel (time, pings used) and "New dive". Card: the sweep turns and pings fire on a
   timer. Tested: wrecks never overlap and sit on the seabed inside the map; marking hits only
   within the tolerance; echo values stay in 0..1.

8. **`teletext`: Teletext.** A teletext magazine, "Lakeside Text", on a fixed 40 × 25 grid
   (`grid.cols`/`rows`). The base layer uses a bitmap tileset drawn in code: tiles of 6 × 9
   pixels, holding the 64 2 × 3 mosaic block glyphs (each block 3 × 3 pixels) and a 5 × 7
   letterform set (printable ASCII), drawn into a canvas and loaded with `loadTileset` (canvas
   source or data URL). The grid is fixed at 40 × 25 and the cell size follows the stage: on
   each resize `fontSize` is set to the largest size at which 40 × 25 cells fit, and the page
   is centred on black. Pages: 100 index, 101–103 local news (invented,
   gentle), 200 weather with a mosaic map of an invented lake district and temperatures, 300 TV
   tonight, 400 a mosaic picture page, 888 a clock page. Text and graphics share the grid; colour
   comes from `charColor`/`cellColor` per span, written as a small page language parsed into
   cells (colour codes, double height via `scale(1, 2)`, mosaic runs). The header shows the
   requested page number while the "search" counter rolls through page numbers before the page
   lands, and a live clock. Subpages rotate (1/3, 2/3, 3/3). Input: an on-screen keypad (0–9),
   the four coloured Fastext buttons per page (links), digits on the keyboard, and taps on any
   three-digit page number printed on a page. Card: pages cycle with the rolling counter.
   Tested: the mosaic encoder maps each 2 × 3 pixel block to the right glyph index; every page
   fits 40 × 25; Fastext links point at pages that exist.

### Batch 3

9. **`aquarium`: Aquarium.** A planted ASCII fish tank. Fish are short glyph strings
   (`><>`, `><(((°>`, a big slow `><((((°>` angelfish), mirrored by swim direction, schooling with
   `TextmodeVector` steering (separation, alignment, cohesion, wall avoidance), each species its
   own colour and speed. A crab walks the sand; seaweed and plants sway (stacked glyphs bent by
   `noise`); bubbles rise from an air stone with `charRotation` wobble; sand is a glyph ramp of
   noise. A caustics layer (additive) plays light ripples over everything from a material shader
   (day), and at night the tank goes dark under a cold ambient with a point light from the hood
   lamp. Tap to drop food flakes (a pool of 40) that drift down; fish steer to them and eat. Drag
   to stir a current. Overlay: Day/Night, Add fish (cap), Feed. Card: daytime with an automatic
   feeding. Tested: the steering step keeps fish inside the tank and caps speed; food is pooled.

10. **`ansi-studio`: ANSI studio.** A character-art editor. The art lives in its own cell
    model (glyph, glyph colour, cell colour per cell), drawn to an art layer each frame. A fixed art grid (80 × 25 on wide
    screens, 48 × 25 on phones, scaled to fit) with tools: pencil, line (drawn with `line()`
    preview), box (box-drawing glyphs that join to neighbours: `┌─┐│└┘├┤┬┴┼`), oval, fill bucket
    (flood fill), text (keyboard on desktop, a text field on touch), eyedropper. A palette of
    the 16 ANSI colours for glyph and cell, and a glyph picker restricted to default-font glyphs
    the implementer has looked at and found correct (traps.md: `█`, `░` and the card suits hold
    UrsaFont artwork, so solids are a space on a cell colour): box pieces, half blocks, arrows,
    symbols, letters. An overlay layer draws the cursor, tool previews and a faint grid. Undo
    and redo (50 steps). Export is the studio's own, from its cell model: "Save .txt" (plain
    glyphs) and "Save .ans" (the same with ANSI colour escape codes), as Blob downloads whose
    object URL is revoked. (The library's exporters are the separate `textmode.export.js`
    add-on, which this repo does not install; its PNG captures the composited canvas, editor
    chrome included.) Card: a scripted artist draws a small
    harbour scene with the tools, tool by tool, then clears and starts over. Tested: flood fill
    fills exactly the connected region; box joins pick the right glyph for each neighbour
    pattern; the undo stack is capped; the .ans encoder emits the right escape for each colour.

11. **`bonsai`: Bonsai.** A bonsai in a glazed pot, grown in characters. A seeded branching
    model (trunk, branches, twigs with direction, length and thickness; capped segment count) is
    drawn cell by cell, the glyph chosen from each segment's local direction (`|`, `/`, `\`, `_`,
    `~`) and thickness, leaves as clusters from a glyph ramp (`.`, `,`, `*`, `&`, `@`). Growth
    plays out with the library's easing; wind from `noise` sways branches by depth. Seasons cycle:
    spring blossom (pink), summer greens, autumn leaves that turn and fall (pooled, rotating with
    `charRotation`) onto the table, winter bare branches with a snow layer. A paper backdrop with
    a dithered gradient. Input: tap a branch tip to grow it; with the "Prune" tool on, a tap cuts
    the twig under it; drag sideways to blow wind. Overlay: Grow/Prune, Season, New tree.
    Card: a tree grows, then the seasons turn. Tested: the generator is deterministic per seed,
    stays inside its bounds and respects its segment cap; the direction-to-glyph function maps
    each octant to its glyph.

12. **`rime`: Rime.** An ice-slide puzzle on a frozen pond. The skater slides until it hits a
    rock, a snowdrift or the bank; reach the warm hut. Levels come from a seeded generator kept
    only when a breadth-first solver finds a solution of the wanted length (difficulty rises by
    level). Input: swipe (`t.swipe`), arrow keys/WASD, or on-screen arrows; the slide animates
    with easing and leaves skate marks. Moves against par, "Hint" shows the solver's next move,
    "Reset". Ice shimmers with a noise glyph ramp, snow falls on its own layer, the level number
    arrives as a FIGlet banner. Card: the solver plays level after level. Tested: every
    generated level is solvable and the BFS solver's answer is minimal, checked against an
    independent iterative-deepening search on small levels; a slide stops at rocks and banks.

## Building and verification

Batch 1 starts with the stage's fill mode, `stage.pointer` and the showcase test (one commit,
Mode A): `pnpm check:pkg textmode-js` and a `/dev/cards.html?pkg=textmode-js` pass over a page
of reference cards to show they are unchanged. Each piece is then built by one implementer;
pieces in a batch share no files, so they are built in parallel. Implementers report traps they
find to the batch owner, who adds them to `shared/traps.md` when landing the batch. Each batch is verified per
`docs/showcases.md` § Verifying a batch (check, cards page, screenshots at 1280 and 390 wide, one
scripted touch interaction per piece dispatched as real `TouchEvent`s, a reviewer pass), then
committed and deployed on its own. When the third batch lands, `docs/package-showcase-list.md`
marks textmode.js `✅ showcases (12)` with the twelve names.
