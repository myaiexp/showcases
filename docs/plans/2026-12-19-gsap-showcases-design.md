# GSAP showcases

Date: 2026-12-19. Mase asked for proper GSAP showcases: original pieces that show what the
library can do when its parts are combined, not docs ports, built in batches that land and
deploy as each completes, overnight and without a verdict between batches. They follow the
showcase kind (`docs/showcases.md`): `showcase.ts`, the wide 320px cards, the quality bar
and the per-batch verification. This doc covers only what is specific to GSAP: the
bookkeeping rules its engine needs and the set of pieces.

## What GSAP is good at, and what the set must show

GSAP is a DOM/SVG/object tweening engine whose strength is composition: timelines with
labels and the position parameter, nesting, `tweenTo` / `timeScale` / `progress` control,
and a large set of plugins that each add one capability. v3.13+ ships every former Club
plugin on npm, and the gallery has 3.15.1: ScrollTrigger, Observer, ScrollTo, Flip,
Draggable + Inertia, SplitText, ScrambleText, Text, DrawSVG, MorphSVG, MotionPath,
Physics2D, PhysicsProps, CustomEase / CustomBounce / CustomWiggle, the EasePack, Pixi,
plus the core utilities (`quickTo`, `quickSetter`, `utils.*`, keyframes, stagger objects,
modifiers, the ticker).

The reference gallery (159 examples) shows each of these one call at a time. Every piece
below composes at least four of them into one finished thing, and its input drives GSAP
(drag, throw, scrub, swipe, tap) rather than sitting beside it. No two pieces share their
lead feature.

## Bookkeeping: what a GSAP showcase must do

Read from `node_modules/gsap/gsap-core.js` (`Context`, `Animation`):

- **`gsap.context(fn, el)` keeps every animation created while it is active** in
  `ctx.data` until `revert()`; it never prunes finished ones. `ctx.add(fn)` and functions
  it wraps record the same way each time they run. So long-lived things (Draggables,
  Observers, ScrollTriggers, SplitTexts, looping timelines, the preview script) are created
  inside the context, and **per-input tweens are created outside it** (event handlers and
  plugin callbacks already run with no context active) and tracked.
- **A tween that finished, was killed, or was fully overwritten has no `parent`** (root
  tweens are removed by the global timeline's auto-remove; `kill()` and overwrite interrupt
  them). Verified with a node probe. So the tracker prunes on `!anim.parent` each time it
  adds, and stays bounded however long the piece runs.
- **`packages/gsap/shared/live.ts`** holds that tracker: `createLive()` returns
  `{ add(anim), kill() }`; `add` prunes then records a root animation and returns it, `kill`
  kills everything left. Only root animations go in (a tween nested in a timeline belongs to
  the timeline). It is bookkeeping, not a feature, so it may live in `shared/`.
- **Nothing page-wide.** No `gsap.defaults`, `gsap.config`, `ScrollTrigger.defaults` /
  `config` / `normalizeScroll`, ScrollSmoother, `gsap.matchMedia` or `exportRoot` in a
  showcase (package-rules.md: those need `shared/frame.ts`, and no piece here needs them).
  `registerPlugin` is idempotent and fine. CustomEase, CustomBounce and CustomWiggle
  register their ids page-wide, so ids are prefixed with the slug
  (`'race-replay-runner-3'`) and the created ease is passed directly rather than looked up
  by string. `gsap.ticker.add` is paired with `ticker.remove` in cleanup.
- **Scroll inside the piece only.** ScrollTrigger always gets `scroller:` the piece's own
  scrolling element; the page's scroll is never read or moved. ScrollTrigger's statics act
  on every trigger on the page, including other cards' (the cards page mounts several
  scroll pieces at once), so `ScrollTrigger.refresh / getAll / killAll / update / sort /
  clearScrollMemory` are not called; a piece refreshes its own instances (`st.refresh()`).
- **Callbacks re-enter the context.** An animation remembers the context it was created
  in, and its callbacks (`onComplete`, `onRepeat`, `.call()`, …) run with that context
  active (`_callback` in gsap-core.js); ScrollTrigger callbacks run through `ctx.add`. So a
  looping preview timeline or a ScrollTrigger `onUpdate` created in the context records
  every tween its callbacks start, once per cycle. Wrap such a callback's body in
  `ctx.ignore(() => …)`, or create the looping animation outside the context, track it
  with `live` and kill it in cleanup. Draggable and Observer callbacks don't re-enter.
- **Callback-chained animations count as per-input.** A koi's next route, a flap's next
  step, a runner's re-rank Flip: anything a callback starts goes through `live.add`.
- **Flip on a changing list:** a re-rank or drop that lands while a Flip is still running
  calls `Flip.killFlipsOf(targets)` (or `getState` with the running one completed) before
  capturing the new state, so items don't jump.
- **Cleanup order:** stop timers and the preview script, `live.kill()`, `ctx.revert()`,
  remove ticker listeners and observers, disconnect ResizeObservers, then dispose any
  renderer (Pixi). `ctx.revert()` reverts SplitText, Flip, Draggable, Observer and
  ScrollTrigger instances created inside it.
- **SplitText after fonts.** Split inside `document.fonts.ready.then(...)` guarded against
  unmount, or use `autoSplit: true` with `onSplit(self)` returning the animation, so a
  first visit with the webfont still loading does not split into empty lines.

- **Pixi (piece 10):** `PixiPlugin.registerPIXI(PIXI)` once at module load. Pixi v8's
  `app.init()` is async and the card may unmount first, so cleanup sets a `disposed` flag
  and the init continuation destroys the app (`app.destroy(true, { children: true })`)
  when it finds the flag set; otherwise cleanup destroys it. One canvas per mount, its
  WebGL context freed on unmount.

`test/gsap-showcases.test.ts` (new; it globs the gsap example folders that hold a
`showcase.ts`, through `test/example-sources.ts` and `test/meta-file.ts`) enforces what text
can catch, on each showcase's `.ts` files with comments stripped first (`//` lines and
`/* */` blocks, as `paper-js-offline.test.ts` does):

- none of the page-wide calls above (`gsap.defaults(`, `gsap.config(`, `matchMedia(`,
  `exportRoot(`, `normalizeScroll`, `ScrollSmoother`, `ScrollTrigger.` followed by
  `defaults|config|refresh|getAll|killAll|update|sort|clearScrollMemory`);
- `ticker.add(` occurrences ≤ `ticker.remove(` occurrences;
- each ScrollTrigger config has a `scroller`: the test finds every `ScrollTrigger.create(`
  and every `scrollTrigger:` key, brace-matches the object literal that follows, and
  expects `scroller` inside it; the string shorthand (`scrollTrigger: '…'`) fails;
- no `fetch(`, no `XMLHttpRequest`, no `http(s)://` outside SVG/XLink namespace strings;
- no `addEventListener` on `document` or `window` other than `'resize'` (keys go on the
  focusable root, showcases.md).

## Common to every piece

- DOM / SVG built in code into `el`, sized from `el.clientWidth/Height` with a
  `ResizeObserver` where layout depends on it. Card 560 × 320 (full width × 320 on a phone),
  full view up to 1200 × `min(78vh, 720px)`. Each piece has a compact layout below ~560px
  wide that drops secondary chrome rather than shrinking it to illegibility.
- Preview: alive with no input, a scripted loop driven by one repeating timeline or
  `delayedCall` chain created inside the context (one handle, not one per round), no
  network, no sound. Full-view-only chrome is not built in the preview.
- Input: pointer events or GSAP's own (Draggable, Observer), which cover touch. Every key
  shortcut also has an on-screen control. Keys listen on the focusable root.
- Pools for anything spawned (particles, ripples, pellets, confetti); the DOM node count
  stays flat over minutes.
- Type: system stacks (`ui-sans-serif`, `ui-monospace`, Georgia), or the gallery's base.css
  font; no new font downloads. Each piece picks a deliberate palette.
- Art is drawn in code (SVG paths, gradients); the names in data files (airports,
  artists, runners, tasks) are invented for the piece.
- `main.ts` is the readable entry; scene, data, input and per-feature files beside it,
  each ≤300 lines with a header line. `docs` lists the vendored files whose APIs it uses.

## The set (twelve, three batches)

### Batch 1

1. **`departure-board`: a split-flap departures board.** An airport board of 6–8 rows
   (time, destination, flight, gate, remarks) made of flap cells. A character change runs a
   per-cell timeline that steps the flap through the intervening characters (the top half
   folds down with `rotationX` and `transformPerspective`, the next character is set
   `onRepeat`), settling on a CustomBounce; changes ripple across a row with a stagger. The
   remarks column changes by ScrambleText (BOARDING → GATE CLOSED → DEPARTED). A simulated
   clock runs fast: departed rows leave, new ones arrive at the bottom and rows re-sort with
   Flip. Tap a row to open a detail strip (Flip) with the route drawn as a great-circle arc
   (DrawSVG) and a plane flying it (MotionPath, `autoRotate`). Controls: language toggle
   (English / Suomi: the whole board re-flaps), "+1 hour". Phone: flight and gate columns
   drop. Preview: the clock runs, rows update and re-sort. APIs: timeline + repeat/onRepeat,
   stagger, CustomBounce, ScrambleText, Flip, DrawSVG, MotionPath, `utils.wrap`.

2. **`record-crate`: a record shop browser.** A grid of record sleeves (cover art
   generated in SVG per record from a seed: shapes, stripes, type) with genre chips and a
   sort (artist / year). Filtering and sorting are Flip transitions with `onEnter` /
   `onLeave` (scale and fade) and `absolute`; a grid ↔ list toggle is another Flip. Tap a
   sleeve: it Flips into a detail view, the vinyl slides out on a timeline, the tonearm
   swings in, and the disc spins on an endless rotation tween. Drag the disc to scratch:
   a Draggable `type: 'rotation'` with `inertia: true` pauses the spin on press and on
   throw-complete tweens the spin's `timeScale` back to 1. The tracklist reveals with
   SplitText lines. Close Flips back. Phone: two-column grid, detail stacks vertically.
   Preview: a filter cycle, then a record opens and spins. APIs: Flip (getState/from,
   onEnter/onLeave, absolute, nested), Draggable rotation + InertiaPlugin, SplitText,
   timeline, `timeScale` tween, stagger.

3. **`paper-toss`: flick paper into the bin.** A three-quarter view of an office floor with
   a bin at a varying distance and a desk fan whose wind strength and direction change
   each round (the fan's spin is a repeat tween whose `timeScale` follows the wind). Drag
   the crumpled ball and release: `InertiaPlugin.track` / `getVelocity` measures the flick,
   and a PhysicsProps tween on a proxy `{x, y, z}` gives each axis its own velocity and
   acceleration (gravity on y, wind on x), projected to the screen with a scale from z each
   update. In the update the ball is tested against the bin's rim, and every outcome kills
   the physics tween before its own animation starts: in (it drops into the bin
   along a MotionPath, the bin shakes with CustomWiggle, the score and streak count up), rim
   (it bounces off with CustomBounce), or miss (it lands and rolls out with friction). A
   pooled trail of a few dots. Preview: a ghost throw every few seconds, some missing.
   APIs: Draggable, InertiaPlugin tracking, PhysicsProps, MotionPath, CustomWiggle,
   CustomBounce, timeline, `quickSetter`.

4. **`lumen-lamp`: a product scroll story.** A desk-lamp product page inside the piece's
   own scroller. A sticky stage (CSS `position: sticky`; ScrollTrigger's `pin` in a nested
   scroller pins by transform, which lags on touch) holds an SVG lamp; one master timeline
   with labels is scrubbed by a ScrollTrigger (`scroller`, `scrub`, `snap: 'labelsDirectional'`).
   Chapters: the hero headline reveals by SplitText masked lines while the lamp's outline
   draws in (DrawSVG) and fills; an exploded view separates the parts with callout lines
   (DrawSVG) and labels; the arm articulates (`svgOrigin` rotations) and the light cone
   warms while a colour-temperature readout counts 2700K → 6500K (snapped counter); the
   shade MorphSVGs through three shapes; a closing spec sheet counts its numbers up. A
   chapter rail of dots tracks progress (`onUpdate`) and jumps by ScrollTo to
   `labelToScroll`. Phone: the copy sits under the lamp. One function builds the master
   timeline (paused, no ScrollTrigger); the full view attaches it with
   `ScrollTrigger.create({ animation: tl, scroller, … })`, and the preview builds no
   scroller and no trigger, and plays the timeline forward and back on a repeating
   `tweenFromTo`, so only one controller ever drives `progress`. APIs: ScrollTrigger
   (scroller, scrub, snap, labelToScroll), ScrollTo, SplitText, DrawSVG, MorphSVG,
   timeline labels.

### Batch 2

5. **`race-replay`: a marathon replay.** An SVG city (river, parks, blocks) with a course
   path and eight runners. Each runner's pace profile (generated splits) becomes a
   CustomEase (distance fraction over time), so its one MotionPath tween across the course
   carries its whole race; all eight start at 0 on one master timeline with labels at each
   10 km and the finish (times when the leader passes). Transport: play/pause, a speed
   control that tweens the master's `timeScale`, a Draggable scrubber on `progress`, and
   label chips that `tweenTo`. A leaderboard re-ranks a few times a second with Flip. The
   leader's trail is a DrawSVG copy of the course. Tap a runner to follow it: the SVG's
   `viewBox` is tweened by the attr plugin each update toward the runner. Preview: the race
   plays at speed and loops. APIs: MotionPath, CustomEase, timeline labels / tweenTo /
   timeScale / progress, Draggable, Flip, DrawSVG, AttrPlugin.

6. **`koi-pond`: a pond you feed.** A top-down pond with four koi. Each koi's head follows
   generated MotionPath routes (`path` as a points array with `curviness`, `autoRotate`),
   a new route started when one ends; the body segments follow the head's recorded
   positions on the ticker with `quickSetter`, so the body bends; fins flap on a
   CustomWiggle ease. Tap the water: a pooled ripple (DrawSVG rings + scale) and a food
   pellet; the nearest koi leaves its route, turns and swims to it (tween with
   `overwrite`), eats it, and resumes. Lily pads are Draggables with inertia inside the
   pond bounds, and drift. Caustic light is a slow `utils.random`-driven gradient tween.
   Preview: koi swim and food drops on its own. APIs: MotionPath, ticker + quickSetter,
   CustomWiggle, Draggable + Inertia, DrawSVG, `utils.random/wrap/pipe`.

7. **`morph-clock`: a clock of morphing numerals.** Large numerals drawn as single-stroke
   SVG paths (a digit set designed in the piece's data file) that MorphSVG into the next
   digit as time changes, with a different CustomEase per column. Modes: clock,
   stopwatch, timer, switched by a segmented control whose layout change is a Flip. The
   seconds ring is DrawSVG; the stopwatch's laps list grows with Flip `onEnter`; the timer
   is set by dragging a dial (Draggable `rotation` with inertia and `snap` to minutes) and
   finishes with a staggered numeral bounce. Phone: numerals scale to width. Preview: clock
   mode with seconds morphing. APIs: MorphSVG, DrawSVG, Flip, Draggable + Inertia snap,
   CustomEase, timeline, stagger.

8. **`kanban-board`: a task board.** Three columns (To do, Doing, Done) of task cards
   (invented tasks, tags, avatars as initials). Drag a card (Draggable, `autoScroll`,
   `zIndexBoost`) and it tilts with its velocity (`quickTo` rotation); a placeholder
   follows `hitTest` over the columns; on drop the DOM moves and Flip animates every card
   that shifted. Add a card (Flip `onEnter`), delete (`onLeave`), filter by tag (Flip),
   collapse a column (Flip). A card dropped in Done draws its checkmark (DrawSVG) and a small
   pooled Physics2D confetti burst. Phone: one column at a time with column tabs; dropping a
   card on a tab moves it there. Preview: cards move themselves across the board. APIs:
   Draggable (hitTest, autoScroll), Flip, quickTo, DrawSVG, Physics2D.

### Batch 3

9. **`deep-sea-descent`: zones of the ocean.** An Observer (wheel, touch, pointer,
   `tolerance`) steps a descent through five zones. It must not trap the page's scroll.
   Wheel: the Observer runs without `preventDefault`, and the piece's own non-passive
   `wheel` listener on its root prevents default only when the descent can still move in
   the wheel's direction, so at the surface or the trench floor the page scrolls on.
   Touch: the scene has `touch-action: none` but the piece's top band (title, gauge,
   buttons) does not, so a phone reader scrolls the page from there or outside. The
   Observer steps the descent
   each a labelled segment of one master timeline played with `tweenTo`: the water's
   gradient darkens, a depth gauge counts (snapped), pressure and temperature readouts
   change, the zone title reveals by SplitText chars, and creatures enter along MotionPath
   curves. In the deep zones the pointer is a torch: a radial mask whose position follows
   by `quickTo` on CSS variables, revealing bioluminescent creatures. Marine snow is a
   pooled drift wrapped with `modifiers` and `utils.wrap`. Up/down buttons and arrow keys.
   Preview: the descent steps down and resurfaces. APIs: Observer, timeline labels /
   tweenTo, SplitText, MotionPath, quickTo, modifiers, `utils.wrap`.

10. **`particle-type`: words of particles.** A Pixi v8 canvas of ~1200 sprites (fewer in the
    preview and on a phone) that form a word: the word is rendered to an offscreen canvas
    and sampled to target points. Transitions between words are PixiPlugin tweens (`x`,
    `y`, `scale`, `tint`, `alpha`) with stagger objects (`grid`, `from: 'center' / 'edges' /
    'random'`, `amount`) and a CustomEase; a "shatter" transition throws the sprites with
    Physics2D before they regroup; the container's colour-matrix filter (PixiPlugin
    `hue` / `saturation`) shifts the palette. Type a word (a text field), pick a transition
    and palette. The pointer pushes nearby particles aside by an offset blended on the
    ticker. Preview: words cycle. APIs: PixiPlugin, stagger objects, CustomEase,
    Physics2D, timeline, ticker, `utils.distribute/shuffle`.

11. **`robot-puppet`: an animated character.** An SVG robot (head, eyes, antenna, body, two
    two-segment arms, legs) with an idle layer (breathing yoyo, a random blink loop,
    antenna on CustomWiggle) and emotes as nested timelines built from keyframes: wave
    (`svgOrigin` arm rotations), jump (squash and stretch on CustomBounce), dance (repeat
    with stagger), sleep (Zzz on MotionPath). The mouth MorphSVGs between expressions; the
    eyes follow the pointer with `quickTo`; a speech bubble types by TextPlugin. Tapping the
    robot tickles it. Emote buttons; an emote eases back to the neutral pose before the next
    starts. Preview: emotes cycle. APIs: keyframes, nested timelines, CustomWiggle,
    CustomBounce, MorphSVG, MotionPath, quickTo, TextPlugin.

12. **`museum-wing`: a horizontal gallery hall.** Vertical scroll in the piece's scroller
    moves a hallway sideways. The hall sits in a sticky stage (as in `lumen-lamp`, not
    `pin`) inside a spacer whose height is the hall's overflow width plus one stage height,
    recomputed on resize; the horizontal tween (`ease: 'none'`, required for
    `containerAnimation`) is scrubbed by a ScrollTrigger over the spacer. Paintings
    (generative compositions drawn in SVG from seeds) are triggered by
    `containerAnimation` ScrollTriggers (which take no `pin`, `snap` or `scrub` of their
    own): their plaques reveal by SplitText, ceiling lights
    switch on as they come near, frames parallax. A floor-plan minimap tracks position and
    jumps rooms by ScrollTo. Tap a painting to inspect it full size (Flip) and back.
    Preview: the hall auto-scrolls. APIs: ScrollTrigger (scroller, scrub,
    containerAnimation, onEnter/onLeave), ScrollTo, SplitText, Flip, stagger.

`lead` in `package.ts` orders them: departure-board, record-crate, race-replay,
lumen-lamp, paper-toss, koi-pond, morph-clock, deep-sea-descent, kanban-board,
particle-type, robot-puppet, museum-wing (each batch adds its slugs as it lands).

## Building and verification

Builders read `packages/gsap/docs/` (vendored, gitignored: `pnpm vendor-docs gsap` in a
fresh worktree) and `node_modules/gsap/` only. Load on the shared 2-core box: this
session and at most two implementer subagents at a time, one piece each. Subagents never
start a dev server or a browser; they run `pnpm check:pkg gsap`. This session runs the one
dev server and does each batch's verification from `docs/showcases.md`: the cards page,
screenshots at 1280 and 390 wide, one scripted interaction per piece in Chrome with touch
emulation on, a reviewer pass, then commit and deploy the batch on its own. Batches run back
to back without waiting for a verdict (Mase's instruction for this run). After batch 3,
GSAP is marked `✅ showcases (12)` in `docs/package-showcase-list.md`. If the dev server or
browser hangs, the session stops and reports rather than starting another.

## Out of scope

GSDevTools, ScrollSmoother, EaselPlugin and CSSRulePlugin: the first two are page-level
tools (ScrollSmoother needs `shared/frame.ts`), the last two drive other libraries or legacy
CSS and add nothing a finished piece needs. Converting reference examples into showcases.
