# css-doodle showcases

Date: 2026-12-19. Mase asked for proper css-doodle showcases: original generative pattern
posters and animated wallpapers that show what the library can do when its parts are combined,
not docs ports. They follow the showcase kind (`docs/showcases.md`: `showcase.ts`, the wide
320px cards, the quality bar, per-batch verification). This doc covers what is specific to
css-doodle: what the set must show, the showcase stage, and the twelve pieces. Batches land
without a verdict between them, so the forks below were decided in-session.

## What css-doodle is good at, and what the set must show

A `<css-doodle>` evaluates the CSS of one cell once per cell of a grid. Per-cell functions
(`@i @x @y @r @p @pn @pick @m`), selectors (`@nth @row @col @even @random @match`) and the
distance functions (`@dx @dy @dr`) give every cell its own value, and `@ux @uy @udx @udy` follow
the pointer. Inside that CSS sit whole languages: `@shape` (2D outlines with groups, booleans,
noise, text), `@svg` (elements, gradients, filters, `animate`, `draw`), `@tile` (slice, voronoi,
hex, triangle, cube, penrose and circle tilings with Conway operators and Hankin stars),
`@plot` and `@place` (points along or inside outlines), `@doodle` (a nested doodle as an image,
recursion with `@depth`), and three GPU languages: `@pattern` (a per-pixel expression
language with textures), `@shaders` (GLSL with `u_mouse`, `u_time` and doodle textures) and
`@scene` (raymarched 3D from the same shape language: lathe, polygon, booleans, lights, drag).
Addons add marbling, paint-like mixing, mesh gradients, springs and wave function collapse.
`update()` re-renders with a new seed, and the doodle's own `transition` animates between
renders.

The reference gallery (500+ examples) shows these one feature at a time. The set below is
twelve finished pieces (a tool, a poster, a wallpaper, a toy), each leading with a different
family and composing at least two more, so the set covers the library rather than repeating
one trick:

| Piece | Leads with | Also composes |
|---|---|---|
| Pottery wheel | `@scene` lathe | fill expressions, light and shadow, `update()` |
| Tile showroom | `@tile` kinds, `op`, `star` | `@p`, grid transforms, `click:cell`, `spring` addon |
| Fair Isle | per-cell selectors, `@match` | `@shape` stitches, `@m`, transitions on `update()` |
| Northern lights | `@shaders` (`u_mouse`, `u_time`) | `@shape` silhouettes, `@r`, layered doodles |
| Swell | pointer functions `@udx @udy` | `@dx @dy`, `$()` CSS math, `@t` |
| Crest forge | `seed` + `@shape` groups | `@svg` text on a path, `@pick`, `@palette` |
| Halftone press | `@pattern` with a texture | nested `@doodle`, `rand`, `ramp`, `shape()` |
| Four seasons | depth grids (`1x2xD`, `@z`) | `@shape` leaves, `@pn`/`@r`, transitions |
| Terrazzo | `@plot.scatter` / `@place` | `@shape` with `@R.t` noise, `@udx` glare |
| Night diner | `@svg` paths, `draw`, `animate` | `@svg-filter` glow, `@r` flicker |
| Endpapers | addons: `marble`, `pigment` | `gradient-2d`, `spring` |
| Type wall | the `cells` attribute (`::letters`) | `@shape` clips, `@t`, `click:cell` |

**No sound.** css-doodle has `@cells` voices (`attribute-cells-voice`), but an `audio: true`
example never mounts as a card, so a sound piece would show a still where every other card
moves.

**No Google Fonts.** `@google-font` fetches, and `shape { text }` with a web font fetches too;
pieces use the page's fonts (Inter from base.css, system serif/mono stacks).

## The showcase stage

`shared/stage.ts` frames doodles at fixed sizes with a caption, a control bar and a live editor.
A showcase owns its whole mount element, so it uses `shared/showcase-stage.ts`
(`createShowcaseStage(el, ctx)`), built on `src/stage/fill.ts` like the Pts, Paper.js and
Phaser fill stages:

- **The root fills `el`** and follows its resizes: `stage.width`, `stage.height`,
  `stage.onResize(fn)`. No caption, bar, hint or editor.
- **Layers.** `stage.doodle(code, { parent, attrs, className, z, inline })` makes a
  `<css-doodle>` that fills its parent (absolute, inset 0) unless `inline`; code says
  `@grid: N / 100%`. `stage.setCode(d, code)` re-renders. A grid that keeps square cells works
  out its columns and rows from the stage size and is rewritten in `onResize`.
- **Warnings** go to `console.warn` once per message, so `/dev/cards.html` reports them (WARN).
- **Input.** In the full view the root is focusable, `touch-action: none`, focused on
  `pointerdown`. Cards stop clicks at the root (a card is a link). Key listeners go on
  `stage.root`. css-doodle reads the pointer (`u_mouse`, `@ux`, `@udx`) from `pointermove` on
  the doodle element itself, so each piece names one **input layer**; every layer stacked
  above it gets `pointer-events: none`.
- **Ghost pointer.** `stage.ghost(target, path)` sends a synthetic `pointermove` to `target`
  (the input layer) every frame at `path(seconds)` → `[x, y]` in 0–1 of its box. In the full
  view it stops at the first real pointer event on the root, so the reader takes over.
- **Lifecycle** is the shared `createLifecycle` (`every`, `after`, `wait`, `frame`, `play`,
  `onDispose`, `dispose`); removing the root disconnects every doodle, which stops css-doodle's
  own loops and WebGL surfaces.

## Shared rules for every piece

- **Files.** `main.ts` (mount: `createShowcaseStage`, layers, wiring, `return stage.dispose`),
  one or more code modules that build the doodle source from state (pure functions of state
  → string, so they are testable in node), `ui.ts` for overlay controls (full view only),
  `showcase.ts`, `style.css`. Each file ≤ 300 lines with a one-line header comment.
- **Card.** Alive with no input, driven through the same code paths a reader would use: a
  script that taps, re-seeds, cycles variants, or a ghost pointer
  (`shared/b-pointer.ts`'s approach: synthetic `pointermove` on the doodle). No overlay
  controls, no network, no sound, lighter settings (fewer cells, smaller GPU rasters).
- **Full view.** Opens moving, like the card, and the reader takes over at the first touch.
  Every interaction works by touch alone; anything a key does also has an on-screen control.
  Overlay controls are the piece's own design (≥ 40px tall touch targets), appended to
  `stage.root` above the layers, and wrap or collapse below 480px wide.
- **Layout.** Laid out for 340 × 320 (phone card), 390 × 640 (phone full view), 560 × 320
  (card) and 1200 × 720 (desktop), from the stage size, re-laid-out on resize.
- **Bounded.** Grid sizes are capped (css-doodle's own limit is 64 × 64 cells; pieces stay
  far under it, scaling cell counts with area). Code is regenerated on input at most once
  per animation frame (coalesce drags), and `@scene`/`@pattern`/`@shaders` recompile only on
  discrete input (a release, a chip, a tap), never per pointermove: pointer-driven GPU
  motion goes through `u_mouse`, and pointer-driven CSS motion through `@ux`/`@udx`. While
  a drag would change GPU code, the piece shows the drag in its own DOM (a handle, a curve)
  and recompiles on release.
- **Look.** Each piece has its own palette and type, deliberate copy, no placeholder text, no
  debug chrome.
- **Offline test.** `test/css-doodle-showcases.test.ts` scans the `.ts` text of every
  showcase folder (regexes over the source, generated code strings included): `main.ts`
  calls `createShowcaseStage` and returns `stage.dispose`; no bare `setTimeout`,
  `setInterval` or `requestAnimationFrame`; every `addEventListener` passes a signal; no
  `document`/`window` key listeners; no `fetch`, `@google-font`, `url(http`; every addon named
  in `@use` is imported from `@css-doodle/addons/<name>` in the folder.
- **Pure logic is tested** where a piece has real logic outside css-doodle (profile
  resampling, chart encoding, a seed from a name): `test/css-doodle-<slug>.test.ts`.
- **Docs.** `showcase.ts` lists the vendored docs pages it used (keys of `docs/MANIFEST.json`)
  and tags with the css-doodle API names.
- **Purity.** Read `packages/css-doodle/docs/` and `node_modules/css-doodle/` and
  `node_modules/@css-doodle/addons/` only. Reading this repo's own reference examples for
  working syntax is fine; they were built from the same docs.

## The set (twelve, three batches of four)

Ordered on the package page by `lead` in the order below, ahead of the reference sections.

### Batch 1

1. **`pottery-wheel`: Pottery wheel.** A studio bench: on the left a vase profile drawn as an
   SVG curve with six draggable handles (radius at heights from foot to lip); on the right the
   pot as a `@scene` `lathe { points: … }` turning on its wheel (`view: 40t 18`), with a
   wheel-head cylinder under it, warm key light, cool fill (`light: … , …`), `ambient`, and
   `shadow`. Glaze chips set the `fill` expression: celadon (a `mix` on `p.y` with crackle from
   `sin` products), tenmoku (dark iron breaking to rust at the rim by `normal`), banded
   (`floor(p.y * k)` stripes), speckled stoneware (`rand`-like hash of `p`). A "Fire" button
   tilts the camera and shows the pot still, glazed. The profile is smoothed (Catmull-Rom
   sampled to ~24 points, x ≥ 0, a wall thickness by an inner contour) in a pure module. The
   lathe recompiles on handle release; during the drag only the SVG profile (and a ghosted
   outline over the pot) moves. Card: a script steps between four stored profiles and glazes
   every few seconds.
2. **`tile-showroom`: Tile showroom.** A floor of glazed tiles seen in perspective
   (`@grid` container `transform: perspective rotateX`), lit by a soft spot that follows the
   pointer. Layout chips: hexagon, Cairo (`op` on hex/grid), Penrose rhombs, Voronoi flags
   (`relax`), triangle with Hankin `star`, and a round-edged grid; glaze chips pick a palette
   (`@p` over 4–5 glaze colours per collection, with per-tile `@r` lightness wobble); a grout
   slider sets `gap`; tapping a tile (`click:cell`) re-glazes that tile, eased with `@spring` (`@use: spring`,
   imported). The input layer is the tile doodle; the light spot above it is
   `pointer-events: none` and follows the pointer through the floor's `@ux`/`@uy`. Card:
   cycles layouts and collections.
3. **`fair-isle`: Fair Isle.** A knitted swatch: every cell a V stitch (`clip-path`
   `@shape` of two leaning ovals) with a subtle yarn texture gradient. The swatch repeats a
   motif chart (an 8 × 8 chart beside it, tappable to toggle stitches) plus peerie bands
   above and below, encoded into the doodle as per-cell `@match`/`@pn` lookups keyed on
   `@x`/`@y` modulo the repeat; background/contrast yarn chips (two colourways per band).
   Painting the chart updates the swatch with each stitch's colour transition. Card: a script
   "knits" by painting chart cells and swapping colourways.
4. **`northern-lights`: Northern lights.** An animated wallpaper: a `@shaders` sky (star
   field by hash, aurora curtains as fbm-warped vertical bands in green → violet, breathing
   with `u_time`, leaning toward `u_mouse`), a ridge of spruce silhouettes along the bottom
   (a second doodle: one row of cells, each a `@shape` spruce with `@r` height), and a lake
   that reflects the sky (the shader mirrors below a horizon line with ripple). Drag across
   the sky to steer the curtains; chips for "quiet / active / storm" set intensity; the
   spruces re-seed on tap. Card: the ghost pointer steers.

### Batch 2

5. **`swell`: Swell.** A black-and-white op-art poster: a dense grid of discs (or bars) whose
   size and rotation follow `hypot(@udx, @udy)` and `atan2(@udy, @udx)` through `$()` CSS
   math, so the field bulges and twists around the pointer, plus a breathing ring from `@dx`/
   `@dy` and `@t` when idle. Three plates (discs, bars, chevrons) and an ink colour chip; the
   poster's title type sits in a band. Card: ghost pointer orbits.
6. **`crest-forge`: Crest forge.** Type a name: it becomes the doodle `seed`, and the crest is
   drawn from it: a shield outline (`@shape` group), a division (per pale, per bend, quarterly,
   chevron via `subtract`/`intersect` groups), one to three charges picked from `@shape`
   presets and bodies (star, heart, crescent from a `subtract`, a tower from rectangles),
   tinctures from a heraldic palette, a motto ribbon with the name on an `@svg` `textPath`.
   Same name, same crest. "Reroll motto" and a few sample names as chips. Card: cycles names.
7. **`halftone-press`: Halftone press.** A gig-poster made of halftone: a `@pattern` that
   reads a `texture` block (a nested doodle drawing bold shapes and the band name with a
   gradient) and prints it as rotated dot screens per ink (two or three spot colours at
   different screen angles, dot size from the sampled channel, a paper grain from `rand`).
   Controls: screen size, ink set, misregistration (offset per ink), and a light handle
   (DOM) that the reader drags; the light's direction shades the source in the pattern's own
   expression, so the pattern recompiles on release, as on every control change. The texture
   doodle is rendered once per compile (the docs describe it as a still image). Card: cycles
   ink sets and light positions.
8. **`four-seasons`: Four seasons.** A tree grown from a depth grid: `@grid: 1x2xD`, where
   every cell holds the next level's two branches (`function-z.md`), `@z(1)` the trunk, each
   level `rotate(@pn(…))` with `@r` jitter and a shrinking `scale`, and the deepest level
   (`@z(D)`) drawn as leaves or blossom (`clip-path: @shape(…)` leaf bodies). D is 8 in the
   full view (255 branch cells) and 7 in a card. A season dial (spring blossom, summer leaf,
   autumn, winter bare with snow caps) rewrites the code: palettes, leaf shapes, leaf
   visibility, a ground doodle (grass, fallen leaves, snow), and a `transition` on the cells
   eases the change. Wind sways the tree: a `@t`-driven rotation on each level, its strength
   from a slider. Tap to grow a new tree (new seed). Card: the seasons turn.

### Batch 3

9. **`terrazzo`: Terrazzo.** A polished terrazzo slab: aggregate chips scattered by
   `@plot.scatter` / `@place` with `relax`, each chip a `@shape` with `@R.t` noise outline
   and a stone colour; three chip sizes in layers; a binder colour; a sheen that follows the
   pointer (`@udx`). Mix chips (marble, glass, brass inlay strips) and a "pour" button that
   re-seeds with a sweep. Card: pours on a timer.
10. **`night-diner`: Night diner.** A neon sign on a dark brick wall: tubes drawn as `@svg`
    paths (an `@shape`-built cup, lettering as strokes, an arrow chasing with `animate`),
    lit with `draw` on power-up, glowing through `@svg-filter` blur, with a faulty tube
    flickering by `@rand`; the brick wall is a doodle grid, lit by the sign's colour. Tap a
    tube group to switch it; a power switch runs the start-up sequence. Card: the sign
    cycles power and flicker.
11. **`endpapers`: Endpapers.** A bookbinder's marbling bench: `@marble` paper with ink
    chips (mixed with `@pigment` so two inks blend like paint), drops and comb passes as
    controls, and the paper shown as the endpapers of an open book whose cloth cover is a
    `@mesh-gradient`; panels spring in with `@spring`. "Pull a sheet" re-seeds. Card: pulls
    sheets on a timer.
12. **`type-wall`: Type wall.** A line of display type set as page elements and made the
    doodle's cells with `cells="#<unique id> ::letters"` (the id is made per mount, so two
    mounts never share cells): every letter gets its own clip (`@shape`), colour and a wave
    in `@t`; tap a letter (`click:cell`) to knock it; type to change the line (a text field,
    capped at 40 characters), which replaces the heading element, since the docs promise a
    redraw when cells are added or removed. Card: cycles three lines.

## Build order and verification

Batch by batch (docs/showcases.md § Verifying a batch): build four, `pnpm check:pkg
css-doodle`, `/dev/cards.html?pkg=css-doodle&slugs=…` OK with no CLEANUP-THROW and no WARN,
screenshots at 1280 and 390 wide, one scripted touch interaction per piece checked by its
visible effect, a reviewer pass, then commit and deploy. The stage, the offline test and this
doc land with batch 1. `docs/package-showcase-list.md` marks css-doodle `✅ showcases (12)`
with batch 3, and `docs/package-rules.md`'s css-doodle entry gains one sentence on
`createShowcaseStage`.
