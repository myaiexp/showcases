# Motion showcases

Date: 2026-12-19. Mase asked for proper Motion showcases: original pieces that show what the
library can do when its parts are combined, "gesture-driven UI, springs and layout animation as
whole product interfaces, not docs ports", built in batches that land and deploy as each
completes, overnight and without a verdict between batches. They follow the showcase kind
(`docs/showcases.md`): `showcase.ts`, the wide 320px cards, the quality bar and the per-batch
verification. This doc covers only what is specific to Motion: the bookkeeping its scopes need
and the set of pieces.

## What Motion is good at, and what the set must show

Motion 14.14 (`motion` on npm) is a hybrid DOM animation engine whose strength is physical,
interruptible UI motion. Its vanilla API, all documented in the vendored pages:

- `animate` (elements, SVG, CSS variables, plain objects, motion values, Three.js objects),
  springs (`bounce`, `visualDuration`, `mass`, velocity carried across interruptions), `arc()`
  paths, keyframes, `stagger` (grid, `from`), easing helpers;
- timeline sequences that can be changed while they play (`add`, `move`, `remove`, `call`,
  `addPause`, labels, `playTo`, `seek`, `speed`);
- `animateLayout` (`data-layout`, shared `data-layout-id` elements and crossfades, `mass:
  'auto'`, scoped updates) and `animateView` (view transitions; iframe only here);
- gestures: `drag` (momentum, constraints, elastic, direction lock, snap to origin), `pinch`
  (scale/rotate limits, rotation snap, origin), `press` (`hold`, `onRepeat`, keyboard), `hover`;
- `scroll` (container, target offsets, timelines), `inView`, `resize`;
- motion values: `motionValue`, `springValue`, `mapValue`, `transformValue`, and the effects that
  render them (`styleEffect`, `attrEffect`, `svgEffect` with `pathLength`, `propEffect`);
- utilities (`mix`, `transform`, `clamp`, `wrap`, `distance`, `progress`, `pipe`), the `frame`
  loop, `scopeMotion`.

The reference gallery (180 examples) shows each of these one call at a time, many of them as a
single UI pattern (a bottom sheet, a like button, a tab underline). The showcases are whole
product interfaces: each composes at least four of the features above into one app a reader
would recognise, its input drives Motion (drag, flick, pinch, hold, scrub) rather than sitting
beside it, and no two pieces share their lead feature.

## Bookkeeping: what a Motion showcase must do

Read from `node_modules/.pnpm/motion-dom@14.14.0/.../dist/es/scope/` and
`framer-motion/dist/es/animation/timeline/index.mjs`, and confirmed with a vitest probe
(happy-dom) on 2026-12-19:

- **A scope keeps an animation until its `finished` promise resolves.** An animation that a
  later one interrupts on the same value, or that is `stop()`ped or `cancel()`led, goes to
  state `'idle'` and its `finished` never resolves, so it stays in the scope's cleanup list until
  the scope ends: 20 overlapping `animate()` calls on one value left 19 entries. Gesture
  callbacks (`drag`, `press`, `hover`, `pinch`, `inView`) created in a scope are bound to it, so
  animations started from them are collected too.
- **`delay()` in a scope never removes itself after firing**, so a card loop
  `const tick = () => { …; delay(tick, 2) }` adds one entry per tick.
- Effects (`styleEffect`, `attrEffect`, `svgEffect`, `propEffect`), `frame.*(fn, true)` loops
  and motion values are not stopped by a scope at all.

An animation's `state` can't be used to prune: a multi-element (staggered) animation reports its
first element's state (`GroupAnimation.state`), a timeline with no active animation reads
`'idle'`, and reading it can flush keyframe resolvers. So a showcase that runs for minutes
splits its work by documented behaviour only:

- **The scope holds gestures and observers only**: `drag`, `pinch`, `press`, `hover`, `scroll`,
  `inView`, `resize` on an element. `scope.cancel()` in cleanup stops them and restores inline
  styles. A card (`ctx.preview`) creates no gestures at all.
- **Every animation goes through `packages/motion/shared/live.ts`**, on a named channel.
  `createLive(M = Motion)` takes the Motion API to use (the page's by default; checkout-flow
  passes its iframe's) and returns:
  - `slot(key)`, whose `animate(…)` and `layout(…)` are `M.animate` and `M.animateLayout`
    with their own types, run outside any scope (through a private scope's `ignore`, which
    clears the active scope, so a gesture callback's scope does not collect them). The result
    stops and replaces the animation already in the slot, and leaves the slot when its
    `finished` resolves while still current. `layout` returns the `LayoutAnimationBuilder`
    (chain `.shared(…)` on it synchronously); its controls are stored when it resolves, and
    stopped on arrival if `kill()` ran or the slot moved on first. `track(controlsOrThenable)`
    does the same for anything else that yields controls (`M.animateView` in the iframe).
  - `after(seconds, fn)` / `every(seconds, fn)`: timers that drop themselves when they fire,
    in place of `delay()`; errors are reported, not thrown into the loop.
  - `onDispose(fn)`: effect cancels, `cancelFrame`, `motionValue.destroy()`, listeners.
  - `kill()`: stops every stored animation, stops late-arriving ones, clears timers, runs
    `onDispose` callbacks last-registered first. Idempotent.
  - `size`: stored animations plus pending builders, for tests.

  A key names the element and the values it animates (`'sheet:y'`, `card-${i}:tilt`,
  `confetti-${i}`). Starting a new animation on a key stops the old one, which is what
  interrupting it would do anyway; two animations that must run together on one element use
  two keys. Keys come from fixed names, item ids or pool slots, so the store is bounded by the
  piece's own structure. An animation that a gesture interrupts (drag grabbing a springing
  element) stays stored until its key is reused, which is bounded the same way. It is
  bookkeeping, not a feature, so it lives in `shared/`.
- **Layout nodes outlive their elements.** `animateLayout` mounts a projection node for every
  `[data-layout]` / `[data-layout-id]` element in its scope on Motion's page-wide document root,
  and only a later layout update that removes the element unmounts it (measured 2026-12-19: one
  photo-library card left 66 detached elements reachable after unmount). So `live.kill()` runs a
  last instant `animateLayout` per root it has seen that removes them, flushed synchronously
  (`flushLayoutSnapshots`) before the piece's own dispose callbacks. A piece passes its root as the
  first argument of every `layout` call, removes a layout-animated element only inside a layout
  update, and never strips the layout attributes from one (a row lifted out of layout during a drag
  carries `LIFTED` from `live.ts` meanwhile, so the release still finds it).
- **No `animate`, `animateLayout` or `delay` imported from `'motion'` in a showcase**, so
  nothing bypasses `live`. Long loops (`repeat: Infinity`) and the mount-time intro go through
  `live` too.
- **Previews never synthesise pointer events.** `shared/pointer.ts` queues every scripted
  gesture page-wide, so with many cards on screen each moves once a cycle. A card instead
  calls the piece's own action functions (`openPhoto(3)`, `setDetent('half')`) and animates its
  motion values on `live.every` timers. A card builds no gestures and no full-view controls.
- **Nothing page-wide.** No `animateView` from the page's `motion` (one piece runs it inside
  `shared/frame.ts`'s iframe), no `scopeMotion` `matchMedia`, no window-level `scroll()` or
  `resize()`: `scroll` always gets `container:` the piece's own scroller, and `resize` always an
  element. Keys listen on the piece's focusable root, never on `document`; no listener on
  `window` other than `'resize'`.
- **Effects and motion values bound to a gesture element are set up before the gesture**
  (`styleEffect(el, { x })` then `drag(el)`), as drag.md says, so the gesture moves the piece's
  own values.
- **Cleanup order:** `live.kill()`, then `scope.cancel()`, then disconnect ResizeObservers and
  dispose any renderer (Three.js: the stage's `dispose()`; iframe: removing it). Cleanup is
  idempotent and safe to run before an async part of the mount (the iframe load) finished:
  that part checks `signal.aborted` after each `await`.
- **Press and drag on one element.** `press` cancels a pending `hold` when the pointer moves,
  and reports a press that ends during a drag as `success: false`. So a long-press and a swipe
  on one element arbitrate by movement (moving first means swipe), and where a hold and a drag
  are one gesture (chat's mic), the outcome is decided from the drag's offset in the press-end
  callback, never from `success`.

`test/motion-showcases.test.ts` (new; it globs the motion example folders that hold a
`showcase.ts` through `test/example-sources.ts` and `test/meta-file.ts`) enforces what text can
catch, on each showcase's `.ts` files with comments stripped first:

- no `animate`, `animateLayout`, `animateView` or `delay` among the names of an
  `import { … } from 'motion'`; no `delay(` call; no `loopGesture` / `gesture` import from
  `shared/pointer.ts`; no `matchMedia`;
- every bare `scroll(` call (not `.scroll(`, `autoScroll(`, `scrollTo(`) has `container` inside
  its parenthesised arguments (paren-matched, strings skipped; the options may be the first or
  the second argument); no bare `resize(` whose first argument starts with `(`, `function` or
  `async`;
- bare or `frame.` calls of `read|update|render|preRender|postRender` whose paren-matched
  arguments end in `, true` number ≤ `cancelFrame(` occurrences;
- no `fetch(`, no `XMLHttpRequest`, no `http(s)://` outside SVG/XLink namespace strings;
- no `addEventListener` on `document` or `window` other than `'resize'`;
- `live.ts` itself is unit-tested in the same file (happy-dom, animating motion values): a
  finished animation leaves the store; a second animation on the same key stops the first and
  the store holds one; `kill()` stops a running one; timers cleared by `kill()` never fire; an
  animation started through `live.slot(k).animate` inside `scope.run` survives `scope.stop()` (proof it
  was not collected); `track` with a thenable that resolves after `kill()` stops the controls it
  yields, and one superseded on its key before resolving does too.

The guard can't see the iframe piece's `M.animate` calls; its reviewer checks those by hand.

**Where the API is documented.** `press`'s `hold`, `repeat` and `onRepeat` (returned from the
press-start callback as a handlers object; `onRepeat` needs `repeat`) are in the motion-dom
`index.d.ts` only, which purity allows; such pieces cite `press.md` for `press` and say so in a
comment. The gallery's older notes (`shared/ui.ts` "a card is 260x200", `stageHost`'s 200px,
`viewStage`'s 200/340px) predate showcase cards: a showcase sizes its own hosts from `el`.

## Common to every piece

- DOM / SVG built in code into `el`, sized from `el.clientWidth/Height` with a `ResizeObserver`
  (or Motion's element `resize`) where layout depends on it. Card 560 × 320 (full width × 320 on
  a phone), full view up to 1200 × `min(78vh, 720px)`. Each piece has a wide layout (≥ 760px:
  the app as it would sit on a tablet or desktop, a second pane where the product has one) and
  a compact one (< 560px: the phone app), never a phone mock-up floating in empty space.
- Preview: alive with no input, scripted by one `live.every` loop calling the piece's actions;
  no network, no sound, no full-view chrome.
- Input: Motion's gestures (which cover touch, mouse and pen) plus buttons; every key shortcut
  has an on-screen control. A press target is a `<button>` or gets `tabindex="0"`, since
  `press` makes it keyboard-activatable.
- Pools for anything spawned (confetti, ripples, waveform bars); the DOM node count stays flat
  over minutes. Lists the user can add to are capped (a chat thread keeps its last 40 messages).
- Type: system stacks (`ui-sans-serif`, `ui-monospace`, `ui-rounded`, Georgia) or base.css's
  font; no font downloads. Each piece picks a deliberate palette; art (photos, album covers,
  maps, avatars) is drawn in code from seeds, and every name in a data file is invented.
- `border-radius` on elements that `animateLayout` resizes is a `styleEffect` motion value
  (layout-animations.md), so corners don't squash.
- `main.ts` is the readable entry; scene, data, input and per-feature files beside it, each
  ≤ 300 lines with a header line. Pure logic (grid maths, detent projection, slot snapping) lives
  in its own module and gets `test/motion-<slug>.test.ts`. `docs` lists the vendored files whose
  APIs the piece uses.

## The set (twelve, three batches)

### Batch 1

1. **`photo-library`: a photos app.** A justified grid of about 30 photos (landscapes drawn in
   SVG or CSS gradients from a seed: sky, hills, water, sun) grouped by invented trips, with a
   sticky month header. Pinch the grid (or Ctrl-wheel, or the −/+ buttons) to change the column
   count 2 ↔ 6: `pinch(grid, …, { scale: false, rotate: false, pan: false })` reads `info.scale`
   and the change is an `animateLayout` with `mass: 'auto'`. Tap a photo: a shared-element
   `animateLayout` (`data-layout-id`) grows it into a lightbox over a backdrop. In the lightbox,
   `pinch` zooms 1–4× with elastic ends around the fingers and `drag` pans when zoomed; at 1×
   a horizontal drag (`directionLock`) pages to the neighbour, the release projected with its
   velocity to pick the page; a vertical drag down shrinks and fades the photo
   (`mapValue` of the drag's `y` to scale and backdrop opacity) and past a distance or a flick
   flies it back into its grid cell through the shared layout id. A filmstrip under the photo
   tracks the page with a sliding frame (shared layout id). Wide: a sidebar of trips;
   compact: trips as chips. Preview: the grid reflows 3 → 5 → 3, a photo opens, pages twice and
   closes. APIs: pinch, animateLayout (shared ids, mass auto), drag (directionLock, momentum
   off), motionValue / mapValue / styleEffect, springs.

2. **`watch-home`: a smartwatch home screen.** A round watch face holding about 37 app bubbles
   on a hexagonal grid (icons drawn as SVG glyphs). Drag the field with momentum and elastic
   constraints; the field's `x`/`y` are motion values bound with `styleEffect` before `drag`,
   and each bubble's scale and opacity is a `transformValue` of its distance from the face's
   centre (`distance`, `clamp`), so bubbles swell in the middle and shrink at the rim as the
   field glides. The digital crown (a knob beside the face) zooms the field: drag it vertically
   or scroll the wheel over it, driving a `springValue` scale with ticks drawn around the knob.
   Tap a bubble (`press`): it grows into its app with `animateLayout` (shared id), and the apps
   are real: Activity (three rings that fill by `svgEffect` `pathLength` springs, staggered),
   Timer (a dial set by dragging, counting down), Weather (a small forecast that staggers in).
   Press the crown to go home. Wide: the watch beside a strap-coloured backdrop and a short
   "now open" caption; compact: the face fills the width. Preview: the field drifts on scripted
   springs, an app opens and closes. APIs: drag (momentum, elastic constraints), motion values
   + transformValue + styleEffect, springValue, press, animateLayout, svgEffect, stagger.

3. **`weather-day`: a weather app you scrub through a day.** One `hour` motion value (0–24)
   drives the whole scene: the sky gradient (`mapValue` across dawn, noon, dusk and night
   colours), the sun and moon riding an arc (`transformValue` of the hour), clouds drifting at
   parallax speeds, window lights in a skyline switching on after dusk, a rain layer for the
   hours the forecast has rain, the big temperature (`on('change')` writes rounded text) and
   the hourly strip's highlight. Drag the strip, or flick it to coast with momentum; the hour
   is a `mapValue` of the strip's `x`. Swipe the scene horizontally to change city (three
   invented cities with their own forecasts; drag paging with velocity projection, pager dots
   with a shared layout id); pull down to refresh (elastic drag, a spinner whose rotation maps
   from the pull, release past the threshold spins it and re-rolls the forecast with a stagger).
   Wide: forecast details beside the scene; compact: below it. Preview: the hour runs through a
   day, the city changes. APIs: motionValue, mapValue (colours), transformValue, drag (momentum,
   elastic, paging), springValue, stagger, animateLayout.

4. **`smart-home`: a home control panel.** A grid of room tiles (living room, kitchen, …) with
   live device states. Tap a tile: it expands into the room panel (`animateLayout`, the other
   tiles reflow, corner radii as motion values). In a room: a light dimmer (a tall pill; drag
   its fill vertically, a `springValue` brightness, the lamp glow a `mapValue`), a thermostat
   whose −/+ use `press` with `hold` and `onRepeat` so a held button steps faster, its arc an
   `svgEffect` `pathLength` and the number rolling, blinds that open by dragging a cord with
   elastic constraints. "Lock all doors" is hold-to-confirm: a 1.2 s `press` `hold` fills a ring,
   release early and it springs back, complete it and the lock icons close in a stagger. Scene
   chips (Morning, Movie, Night) change every device at once through one timeline sequence.
   Wide: rooms grid and the open room side by side; compact: the room opens full-width over the
   grid. Preview: scenes cycle and a room opens. APIs: press (hold, onRepeat), animateLayout,
   drag (constraints, elastic), springValue, svgEffect, timeline sequence, stagger.

### Batch 2

5. **`music-player`: a music app.** A library (albums with covers generated from a seed) and a
   mini-player docked at the bottom. Tap the mini-player: it expands to the full now-playing
   screen with shared layout ids for cover, title and controls; drag the full player down to
   collapse it (the drag's `y` maps to scale and backdrop). The cover is a carousel: swipe to
   the next or previous track, release projected with velocity. The scrubber is a draggable
   head with `axis: 'x'` and constraints, elapsed time from a `mapValue`. Play/pause morphs its
   SVG path (`d` keyframes). The queue opens as a sheet: drag a row's handle to reorder it
   (siblings move with `animateLayout` as it crosses them), swipe a row left to remove it.
   Wide: library and now-playing side by side, queue as a column; compact: the phone app.
   Preview: tracks change, the player expands and collapses. APIs: animateLayout (shared ids),
   drag (axis, constraints, momentum paging), mapValue, SVG path animation, stagger.

6. **`card-wallet`: a wallet of payment cards.** Four cards (invented banks, generated
   patterns) stacked in 3D perspective. Drag the stack down to fan it (a `mapValue` per card of
   the drag offset to its `y` and `rotateX`), tap a card to bring it to the front (the others
   tuck behind on springs). The front card tilts towards the pointer (`springValue` `rotateX`
   / `rotateY`) with a glare whose gradient position is a `transformValue`; tap its corner to
   flip it over (`rotateY`, backface hidden) to show the back. "Hold to pay": a `press` with
   `hold` fills a ring around a terminal icon, then the card dips along an `arc()` path to the
   terminal and a checkmark draws (`svgEffect` `pathLength`). Under the stack, the selected
   card's transactions stagger in and the balance counts. Wide: stack and transactions side by
   side; compact: stacked. Preview: cards cycle to the front and one pays. APIs: 3D transforms,
   springValue, transformValue, mapValue, drag, press (hold), arc, svgEffect, stagger.

7. **`map-sheet`: a maps app.** An invented town drawn in SVG (river, streets, parks, labelled
   places) on a layer you pan by `drag` (momentum, constraints) and zoom by `pinch` (and the
   wheel with Ctrl). A bottom sheet has three detents (peek, half, full): drag it; on release
   its position is projected by velocity and a spring that keeps the release velocity snaps it
   to the nearest detent. As the sheet rises the map dims and the search bar condenses
   (`mapValue`s of the sheet's `y`). The sheet lists places; tap one and the map's camera flies
   to it (`animate` of the layer with an `arc()` path), its pin bounces, and the sheet drops to
   peek showing the place card (`animateLayout`). Category chips filter the pins with a stagger.
   Wide: the sheet becomes a floating side panel with the same detents as heights;
   compact: the phone layout. Preview: the camera flies between places while the sheet steps
   through its detents. APIs: drag (velocity, constraints), pinch, mapValue, springs with
   velocity, arc, animateLayout, stagger.

8. **`chat-thread`: a messenger.** A conversation with an invented friend. Type and send: the
   message flies from the composer into the thread (shared layout id) and the thread shifts
   (`animateLayout`), a typing indicator bounces (staggered repeat) and a reply arrives.
   Long-press a bubble (`press` with `hold: 0.45`): the reaction bar pops out with a stagger, the
   rest of the thread blurs (`transformValue` filter); pick one and its badge springs onto the
   bubble. Swipe a bubble right to reply (`drag` `axis: 'x'` with elastic constraints and
   `snapToOrigin`; a reply arrow scales in by `mapValue` of the offset); past the threshold a
   quote slides into the composer. Moving first cancels the pending hold, so a swipe never opens
   reactions. Hold the mic to record: the mic has `press` (its start callback begins recording
   and the waveform bars) and `drag` (`axis: 'x'`, `snapToOrigin`, its `x` a motion value bound
   by `styleEffect` before `drag`). The press-end callback decides from that `x`, ignoring
   `success`: below −100px it cancels with a shake, otherwise it sends a voice-note bubble whose
   bars play back. The thread keeps its last
   40 messages. Wide: conversation list and thread; compact: the thread. Preview: the
   conversation plays itself (send, typing, reply, reaction). APIs: press (hold), drag (axis,
   elastic, snapToOrigin), animateLayout (shared ids), transformValue, mapValue, stagger.

### Batch 3

9. **`story-editor`: a slideshow editor.** A stage plays a story built from a strip of slides
   (title cards, photos drawn in code, a quote), each a group of segments with a label in one
   Motion timeline. The timeline is changed while it plays: reorder slides by dragging them in
   the strip (`animateLayout` siblings) and the segments `move`; add a slide (`add`), delete one
   (`remove`); pick a slide's transition (slide, zoom, fade) and its segment is replaced. A
   ruler under the stage has a draggable playhead that sets `time`, label chips that `playTo`
   their slide, play/pause and a speed control. Wide: strip beside the stage; compact: strip
   under it, scrolling horizontally. Preview: the story plays and one slide moves. APIs:
   timeline sequences (labels, add, move, remove, playTo, time, speed, call), drag,
   animateLayout, stagger.

10. **`chair-studio`: a 3D product configurator.** An armchair modelled from Three.js
    primitives on the gallery's Three stage (`packages/motion/shared/three.ts`, which registers
    `threeEffect`). Drag the canvas to spin the chair with momentum: an invisible proxy is
    dragged on `x` (bound to a motion value by `styleEffect` before `drag`) and the value turns
    the chair. Fabric and leg swatches `animate` the materials' colours with a stagger across
    parts; "Explode" runs a timeline that separates the parts with labelled callouts (DOM
    labels positioned from the parts each frame); view buttons move the camera between front,
    side and detail on springs. A spec panel scrolls in its own container and `scroll` with
    `container` moves the camera through its chapters. Wide: canvas and panel side by side;
    compact: panel under the canvas. Preview: the chair turns and changes fabric. APIs:
    animate on Three.js objects, drag, motion values, timeline sequence, scroll (container),
    stagger.

11. **`checkout-flow`: a shop checkout.** A four-step checkout (cart, delivery, payment,
    confirmed) in its own document through `shared/frame.ts`, because `animateView` captures
    the whole page. Everything in it uses the iframe's Motion (`M`, from `motionFrame`):
    `createLive(M)`, `M.scopeMotion` for its gestures, `M.drag`, `M.press`, `M.styleEffect`;
    the page's `motion` import supplies types only. The mount awaits the frame and returns
    early if `signal` aborted meanwhile; cleanup is `live.kill()`, the frame scope's
    `cancel()`, then removing the iframe. Each step change is an `animateView` with the product thumbnail as a shared
    element and the step content entering and exiting in the direction of travel (back
    reverses it); the step bar's indicator slides with `animateLayout`. Cart: change quantity
    with `press` steppers, remove an item by swipe (`drag`), totals count. Delivery: options
    selected with a layout indicator. Payment: a card preview that flips in 3D when the CVC is
    focused and fills as the fields are typed. Confirmed: a checkmark draws and pooled confetti
    falls with `stagger` and `arc()`. Wide: order summary beside the steps; compact: summary
    collapsed at the top. Preview: the steps advance on a timer. APIs: animateView (shared
    elements, enter/exit), animateLayout, press, drag, 3D transforms, svg path drawing, stagger,
    arc.

12. **`calendar-week`: a week calendar.** A week of invented events on a time grid. Drag an
    event to another day or time: `momentum: false`, and on release it snaps to the nearest
    15-minute slot in the column under it on a spring, while events that now overlap re-flow
    side by side with `animateLayout`. Drag an event's bottom handle to resize it (its height a
    motion value). Press and hold an empty slot (`press` `hold: 0.4`) to create a 30-minute event
    there; it pops in on a spring and its handle then resizes it like any other.
    Day / Week / Agenda views switch with `animateLayout` and shared ids per event, so each
    event flies to its place in the next view. A now-line moves. Wide: week view with a
    mini-month; compact: day view with a day strip you swipe. Preview: events move themselves
    and the view switches. APIs: drag, motion values, animateLayout (shared ids), press (hold),
    springs, stagger.

`lead` in `package.ts` orders them: photo-library, watch-home, music-player, map-sheet,
weather-day, chair-studio, card-wallet, smart-home, chat-thread, story-editor, checkout-flow,
calendar-week (each batch adds its slugs as it lands, in this relative order).

## Building and verification

Builders read `packages/motion/docs/` (vendored, gitignored: `pnpm vendor-docs motion` in a
fresh worktree) and `node_modules/motion/` with the packages it re-exports
(`framer-motion/dom`, `motion-dom`, `motion-utils`) only. Load on the shared 2-core box: this
session and at most two implementer subagents at a time, one piece each. Subagents never
start a dev server or a browser; they run `pnpm check:pkg motion`. This session runs the one
dev server and does each batch's verification from `docs/showcases.md`: the cards page,
screenshots at 1280 and 390 wide, one scripted interaction per piece in Chrome with touch
emulation on, a reviewer pass, then commit and deploy the batch on its own. Batches run back to
back without waiting for a verdict (Mase's instruction for this run). After batch 3, Motion is
marked `✅ showcases (12)` in `docs/package-showcase-list.md`. If the dev server or browser
hangs, the session stops and reports rather than starting another.

## Out of scope

`motion/mini` (a subset of `animate` with nothing a finished piece needs over the full one),
the CSS spring generation guide (server-rendered CSS, not a runtime feature), Motion+ (paid).
Converting reference examples into showcases.
