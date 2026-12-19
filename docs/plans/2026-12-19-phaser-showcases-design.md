# Phaser showcases

Date: 2026-12-19. Mase asked for proper Phaser showcases: original pieces that show what the
engine can really do, small complete games rather than one feature each, not docs ports. They
follow the showcase kind (`docs/showcases.md`: `showcase.ts`, the wide 320px cards, the quality
bar, per-batch verification). This doc covers what is specific to Phaser: what the set must
show, the stage's fill mode and the shared game layer, and the twelve games. Mase asked for the
batches to land without a verdict between them, so the forks below were decided in-session.

## What Phaser is good at, and what the set must show

Phaser is a whole 2D engine: scenes with their own clocks, two physics engines (Arcade for fast
boxes and circles, Matter for real rigid bodies and constraints), tilemaps, tweens and timelines,
particles, cameras (follow, deadzone, zoom, rotation, shake, fade, several per scene), input that
treats mouse and multi-touch alike, groups and pools, containers, curves and path followers,
render textures, and in v4 a WebGL renderer rebuilt around filters (bloom, glow, blur, shadow,
displacement, wipe, vignette and more on any object or camera), real 2D lighting with normal maps
and cone lights, Gradient and Noise game objects, and SpriteGPULayer, which draws tens of
thousands of animated quads in one call.

The reference gallery (216 examples) shows these one call at a time, and its Highlights are
demos. What it never shows is a *game*: a loop of rules, a goal, a way to lose, a score and a
reason to try again, built from several of these systems at once. So every piece here is a small
complete game with an attract mode, play, an ending and a retry, and each leads with a different
engine family so the set covers the engine rather than repeating one trick.

All games are silent: an example with `audio: true` never mounts as a card (`src/types.ts`),
and a game whose card is a still would undersell it. Sound is a deferred idea, not part of this set.

## The stage in fill mode

`shared/stage.ts` sizes reference examples to a fixed box (200 tall in a card, 520 in the full
view, FIT scaling of an 800×600 game, a caption and a bar beneath). A showcase owns its whole
mount element: about 560 × 320 in a card, up to 1200 × min(78vh, 720px) in the full view, and
390 wide on a phone in either. A game letterboxed into a fixed aspect would be a strip on a phone
and pillarboxed on a desktop, so `createStage` gains `fill: true`:

- **The frame.** The D3 and Paper.js stages each carry a copy of `createFillFrame` (the root sits
  absolutely, `inset: 0`, inside `el`, so `el` alone decides the size; a `ResizeObserver` reports
  each new non-zero size). Phaser would be the third copy, so the D3 version,
  `createFillFrame(el, root)`, moves unchanged to `src/stage/fill.ts` and all three stages import
  it. Paper.js's `createFillFrame(el, background)` becomes a thin wrapper in its own
  `shared/fill.ts`: it creates its frame div (`overflow:hidden`, the background), appends it to
  `el`, calls the shared function with it as the root and returns the result plus `frame`, so
  Paper.js's callers do not change. This move lands as its own commit before batch 1, checked
  with `pnpm check:pkg d3 paper-js`, the whole-repo tsc (a `src/` change) and a
  `cards:snapshot`/`cards:compare` of the d3 and paper-js galleries before and after.
- **Crisp at any pixel ratio.** Phaser 4 renders at one canvas pixel per game pixel and has no
  resolution setting. In fill mode the config uses `scale.mode: NONE` with a game size of the
  box's CSS size × `res` and `scale.zoom: 1 / res`, so the canvas backing store has `res` device
  pixels per CSS pixel and its CSS size is the box. `res` is 1 in a card (cheap: a page of cards)
  and `min(devicePixelRatio, 2)` in the full view. On each resize the stage calls
  `game.scale.resize(w × res, h × res)`, which emits the scale `resize` event scenes lay out from;
  input maps through `displayScale`, so pointer coordinates stay in game pixels. Phaser floors
  the game size, so at a fractional `res` the canvas can be up to one CSS pixel short of the box;
  the root's background is the game's background colour, so the gap does not show.
- **No chrome.** In fill mode there is no caption, hint or control bar (`say` and the control
  factories are no-ops returning null): a game draws its own HUD. In the full view the root keeps
  `tabindex="0"` (focused on pointerdown) and gets `touch-action: none`, so a drag on the game
  never scrolls the page. A card's root gets neither: cards take no input, and a phone must be
  able to scroll the gallery over them.
- `stage.res` and `stage.width`/`stage.height` (CSS pixels, following resizes) are exposed.
- `docs/package-rules.md`'s Phaser entry and `shared/traps.md` gain the fill mode and the rules
  below.

### The shared game layer (`packages/phaser/shared/game/`)

Small modules the games share, each one concept:

- `view.ts`: `screenOf(scene)` (CSS size and `res` from the scale manager), `fitCamera(camera,
  rect, padding)` (zoom and centre a camera so a world rectangle fits the viewport, the rest of
  the screen showing more world or background), `hudCamera(scene)` (sets a scene's main camera
  so its units are CSS pixels: zoom `res`, origin 0) and `onResize(scene, fn)` (scale `resize`
  listener removed on the scene's shutdown, called once at once; this is the sanctioned way to
  listen to the scale manager). Every game's HUD is its own scene, launched in parallel with the
  world scene and listed in the game config's scene list, with `hudCamera` on its main camera:
  the world camera never sees HUD objects and the HUD camera never sees the world, so no game
  routes objects between cameras. The scenes talk through scene events and the registry.
- `text.ts`: `label(scene, x, y, text, style)`: a Text in Inter at the HUD's resolution, so it is
  sharp at any `res`. `fonts.ts` loads the bundled Inter (variable) before the game boots, since a
  canvas Text rasterises whatever face is ready when it is created and never redraws.
- `stick.ts`: a virtual thumb-stick for touch. It claims the first pointer that goes down in its
  zone (a fraction of the screen), draws a base and a knob in the HUD, and reports a unit vector
  and magnitude; several sticks share a scene through Phaser's multi-pointer input
  (`input.addPointer`). A mouse never shows it: it activates only for `pointer.wasTouch`.
- `best.ts`: a per-game best score in `localStorage` under `showcases:phaser:<slug>`, wrapped
  in try/catch (private modes throw), read once at boot. Only a human's run records a best; the
  autopilot never writes. A card never reads or writes storage (it shows only the score). The
  attract mode's title panel shows the stored best, if any.
- `flow.ts`: the shared state machine every game runs: `attract` (the autopilot plays under a
  title panel), `play`, `over` (score, best, retry). It owns only the transitions and their
  events, and whether the current run is the autopilot's; each game draws its own panels.
- `normals.ts`: turns a height canvas (grey levels drawn in code) into a normal-map canvas with a
  Sobel pass, for the lit games (greenhouse, after-hours, moth-pinball, lantern-caves); the
  texture is added with `textures.addCanvas(key, colour).setDataSource(normal)` (traps.md).

## Shared rules for every game

- **Files.** `main.ts` (mount: `createStage(el, ctx, { fill: true })`, game config, scene list),
  scene files (`scene-*.ts`: world, HUD), a Phaser-free model module or two (rules, generation,
  AI; tested in node), `textures.ts` (every texture drawn in code), `autopilot.ts` (the AI that
  plays the card and the attract mode), `showcase.ts`, optional `style.css`. Each file ≤ 300 lines
  with a one-line header comment.
- **Layout.** Each game declares a safe rectangle of world that must always be visible and fits
  the world camera to it (`fitCamera`); the extra space on the long axis shows more world or
  background, never black bars. The HUD is laid out in CSS pixels from the screen edges, with
  touch targets ≥ 44px. Laid out for 340 × 320 (phone card), 390 × 640 (phone full view),
  560 × 320 (card) and 1200 × 720 (desktop full view).
- **Input.** Every game plays with a mouse, with touch alone and with keys where keys make sense.
  Touch is designed in, not mapped from keys: drag, tap, hold, swipe or thumb-sticks. Keyboard
  input listens on the stage root (the stage's config does this), never on `document`.
- **Card.** In a card the autopilot plays forever: no title panel, the HUD reduced to the score,
  a new round starting as soon as one ends. No listeners, no pointer, no sound. The full view
  opens in attract mode with the same autopilot under the title panel, which says "Tap to play"
  (or "Click to play" for a mouse). The first tap or click starts play and focuses the root, so
  keys work from then on; keys pressed before any click do nothing, because the stage root only
  hears keys once it has focus.
- **Bounded.** Everything that spawns comes from a pool sized at boot (bullets, enemies,
  particles' `maxParticles`, pops); score pops and trails reuse objects; render textures are
  fixed-size; recorded history (a ghost lap) has a hard cap. A restart reuses the scene
  (`scene.restart`) and must not grow anything.
- **Cleanup.** The stage destroys the game. `test/phaser-offline.test.ts` scans `shared/*.ts`
  only, so it is extended to every `.ts` under `shared/` (including `shared/game/`). Timers go through the scene clock or the stage;
  listeners on the scale manager or the game are removed on scene shutdown.
- **Look.** Each game has its own palette and art direction, all textures drawn in code
  (`Graphics.generateTexture`, canvas textures). Type is Inter, heavy weights for titles and
  numbers, tabular figures. Copy is short, original and part of the design: a title, a one-line
  goal, the controls for the current input (touch or mouse and keys), score and best. No debug
  chrome, no placeholder text.
- **Pure logic is tested.** Each model module has a `test/phaser-<slug>.test.ts` (vitest runs in
  node, so models never import Phaser).
- **Docs.** `showcase.ts` lists the vendored docs (`repo/skills/*/SKILL.md`, their references,
  `repo/docs/…`, typedefs) whose APIs the game uses, and tags with the docs' API names.
- **Purity.** Read `packages/phaser/docs/` and `node_modules/phaser/` only. Genres are fair game;
  no game recreates a specific existing game's name, characters, art or levels.

## The set (twelve, three batches of four)

Ordered on the package page by `lead`: neon-arena, starfall, after-hours, moth-pinball,
gravel-rally, lantern-caves, harbour-crane, thermals, rooftop-golf, reef-match, hedgerow,
greenhouse. Each batch adds its slugs to `lead` when it lands.

### Batch 1

1. **`neon-arena`: Neon Arena, a twin-stick arena shooter.** A square arena with a glowing grid
   floor. Waves of enemies (drifters that home, splitters that break into two, dashers that wind
   up and charge, a turret ring on every fifth wave) spawn from portals at the edges. The player
   moves and aims independently and fires automatically while aiming. Pickups: a spread shot and
   a shield, each timed. Score multiplier grows with kills without being hit. Lead features:
   Arcade physics with pooled groups (bullets, enemies, pickups) and overlap callbacks; v4 filters
   (camera bloom through ParallelFilters, glow on the player, a vignette; when hit, a
   short Barrel distortion pulse and a red camera flash); particles (explosions, thrust, portal swirl) with `maxParticles`; camera shake and
   flash; tweens for spawns and pickups. Controls: WASD/arrows move and mouse aims (hold to fire),
   or two thumb-sticks on touch (left moves, right aims and fires). Autopilot: steers away from
   the nearest threats with a weighted repulsion and aims at the nearest enemy with lead. Model
   `waves.ts` (wave composition by number, seeded spawn plan) and `steer.ts` (repulsion vector,
   target lead). Tested: wave budgets grow, every fifth wave has turrets, the lead solution hits a
   constant-velocity target.

2. **`harbour-crane`: Harbour Crane, a stacking game.** A gantry crane over a barge; a container
   hangs on a cable and swings. Tap to release; it lands on the stack and settles under real
   physics. A stack that leans too far tips over and the game ends when a container falls in the
   water. Clean drops (within a few pixels of centre) score a combo and square up the stack; every
   ten containers the wind rises (flags and spray show it) and the swing widens. The camera rises
   with the stack and zooms out a little as it grows. Lead features: Matter physics (container
   bodies with friction and density, the cable as a chain of constraint links to a sensor hook,
   the barge as a static body that bobs on a tweened sine), collision events for landing and
   splash, camera pan and zoom, particles (spray, dust), tweens, a Gradient sky that moves from
   afternoon to dusk with the height. Controls: tap, click or space to drop. Autopilot: releases
   when the predicted landing point (swing phase and fall time) is within a tolerance of the stack
   top, with a small seeded error so it eventually fails. Model `swing.ts` (pendulum phase,
   predicted landing x, clean-drop scoring). Tested: the prediction lands within tolerance for a
   simulated pendulum, combo scoring, wind schedule.

3. **`reef-match`: Reef, a match-three puzzle.** An 8 × 8 rock pool of six creatures (urchin,
   starfish, shell, crab, anemone, pearl), each drawn in code. Swap two neighbours by drag or
   swipe; a swap that makes no line swings back. Lines of three clear, four make a current (clears
   a row or column), five make a whirlpool (clears every creature of one kind), an L or T makes a
   bubble bomb (3 × 3). Cascades chain with rising pitch in colour and score. Each level has a
   move budget and goals (collect 20 crabs, break the sand tiles under the creatures); six levels,
   then endless. Lead features: tweens and Timeline for swaps, falls and cascades; containers per
   tile; particles for clears; input drag with a swipe threshold; camera flash on big combos;
   score pops from a pool; a Displacement filter on the water layer. Controls: drag or swipe on
   touch and mouse, keys move a cursor (arrows, space picks, arrows swap). Autopilot: picks the
   highest-scoring swap with a seeded tie-break. Model `board.ts` (find matches, specials, gravity
   and refill from a seeded bag, valid swaps, a deadlock reshuffle) and `levels.ts`. Tested:
   matches found in rows and columns, an L makes a bomb, gravity leaves no holes, refill never
   creates a ready match, every reshuffle has a valid move.

4. **`greenhouse`: Greenhouse, a box-pushing puzzle.** A gardener pushes plant pots onto
   sunlit tiles in a greenhouse. Ten original levels, small to medium, each checked solvable by a
   solver in the tests; a par for moves; undo and restart; a level select that shows solved levels
   and moves. Pots wobble as they slide, a solved pot sprouts, and the next level comes in through
   a wipe. Lead features: a tilemap built from each level's text map, grid movement by tweens with
   a move queue, a pixel font made with RetroFont for the HUD, the Wipe filter for transitions,
   Lighting for the sunlit tiles, scene data passing (level select → level). Controls: arrows or
   WASD, Z to undo, R to restart; swipe on touch (one swipe, one step; a held swipe repeats) with
   undo and restart buttons. Autopilot: plays the solver's solution of the current level, then the
   next. Model `sokoban.ts` (state, moves, undo, win check), `solve.ts` (BFS over pushes with
   dead-square pruning) and `levels.ts`. Tested: every level is solvable within its par, undo
   restores the exact state, a pot cannot be pushed into a wall or another pot.

### Batch 2

5. **`rooftop-golf`: Rooftop Golf, nine holes of mini golf.** Nine original holes on city
   rooftops: walls, sand, puddles (a stroke and back to the last spot), ramps that push, a fan
   that blows, a moving vent cover, a teleporting chimney. Drag back from the ball to aim; the
   line shows direction and power. A scorecard against par, and a hole-in-one flourish. Lead
   features: Arcade physics (a circle body with drag and bounce against tilemap walls and tweened
   immovable movers, overlap zones for sand, puddles, slopes and the cup), tilemap from each
   hole's text map, a camera that fits each hole and pans to the ball, input drag with a power
   line, particles (splash, sand), tweens (the cup swallowing the ball), a Shadow filter on raised
   objects. Controls: drag on touch or mouse. Autopilot: aims at the hole's authored waypoints in
   order with power proportional to distance and a seeded error. Model `holes.ts` (hole maps,
   par, waypoints) and `shot.ts` (drag vector → velocity, scoring words). Tested: every hole has
   a start, a cup and a waypoint chain, power clamps, the scorecard sums.

6. **`moth-pinball`: Moth, a night-garden pinball table.** A portrait table: two flippers, a
   plunger lane, three pop bumpers, a spinner, drop targets that light a lantern when all are
   down, and a moth lock that releases a multiball. The table is dark and lit by v4 Lighting: the
   lanterns and bumpers are point lights that flash on hits, over a normal-mapped table. Lead
   features: Matter physics (compound flipper bodies on hinge constraints driven by angular
   velocity, sensors for lanes and targets, restitution on bumpers, a fast-ball iteration count),
   Lighting with normal maps, a Glow filter on lit inserts, a camera that follows the ball when
   the screen is too short to show the whole table, particles, a data manager for the table
   state. Controls: left and right halves of the screen (touch or mouse) for the flippers, hold
   the bottom right to pull the plunger; Z and / (or arrows) flip, space plunges. Autopilot: flips
   when the ball enters a flipper's zone moving down, plunges with a seeded power. Model
   `table.ts` (scoring rules, target banks, lock and multiball state machine). Tested: a full
   bank lights the lantern, two locks start multiball, ball save in the first seconds.

7. **`thermals`: Thermals, a one-button glider.** A paper glider over endless hills at sunset.
   Hold to dive and gain speed, release to pull up and trade speed for height. Rising thermals
   (shown by drifting seeds) lift the glider; lanterns on the way are points; touching the ground
   ends the flight. The day moves to night as you go and the first stars come out. Lead features:
   the Gradient game object for the sky, Noise game objects for clouds and the hills' texture,
   TileSprite parallax layers, a Graphics-built terrain stream, particles for seeds and the
   glider's trail, camera follow with a lookahead offset, the Tilt Shift filter on the far layer.
   Controls: hold anywhere (touch or mouse) or hold space. Autopilot: dives when above a target
   altitude that follows the terrain ahead, pulls up when low or in a thermal. Model `flight.ts`
   (glide physics: lift, drag, dive; deterministic step) and `terrain.ts` (seeded height
   function, thermal placement). Tested: level flight loses height slowly, a dive gains speed,
   terrain is continuous across chunks.

8. **`after-hours`: After Hours, a stealth heist.** A dark gallery after closing: guards walk
   patrol routes with flashlights. Tap a floor tile and the thief walks there by the shortest
   path; take the three marked artworks and reach the skylight. Seen means caught: a guard sees
   you when you are inside the cone and in line of sight. Each level adds a guard or a camera.
   Lead features: v4 cone lights for the flashlights (and point lights for exhibit lamps) over a
   normal-mapped tilemap, ray-cast vision polygons from Geom (walls as lines) drawn as the cones'
   true visible area, path followers for patrols, a tweened walk along the thief's path, camera
   fade on capture, a Blur filter on the HUD's panel backdrop in the full view only (cards skip
   it). Controls: tap or click a tile; arrows or
   WASD also step. Autopilot: A* with a cost for tiles in or near a cone, waiting in safe cells
   until the next step is clear. Model `grid.ts` (A* on the level grid), `vision.ts` (point in
   cone and line of sight over wall segments) and `levels.ts`. Tested: A* gives shortest paths,
   walls block sight, a point behind a guard is unseen.

### Batch 3

9. **`lantern-caves`: Lantern Caves, a platformer in the dark.** Each run is a new cave (seeded
   cellular automata, then a guaranteed path). The only light is the miner's lantern and the
   crystals; the lantern's oil runs down and refills at oil lamps; collect twelve crystals and
   reach the lift. Bats wake in the light. Lead features: a tilemap made at run time from the
   generator's grid, Arcade physics against it (one-way ledges, coyote time, jump buffering),
   Lighting with normal-mapped tiles (the lantern's radius is the oil), camera follow with a
   deadzone, particles (drips, dust), a minimap camera that fills in as you explore. Controls:
   arrows or WASD and space; on touch a thumb-stick on the left and a jump button on the right.
   Autopilot: follows the generator's guaranteed path with jump rules. Model `cave.ts` (seeded
   automata, flood fill, path, crystal and lamp placement). Tested: deterministic for a seed, the
   start reaches the lift, every crystal is reachable.

10. **`hedgerow`: Hedgerow, a tower defence.** Beetles march along a winding garden path toward
    the vegetable patch. Drag a defender from the tray onto a free plot: a thorn bush (fast single
    shots), a honey pot (slows in an area), a gust flower (pushes back along the path). Tap a
    defender to upgrade or sell. Waves grow; lives and seeds (money) in the HUD; a fast-forward
    button. Lead features: Curves (a spline path) with PathFollowers for every beetle, drag and
    drop with drop zones, pooled projectiles with Arcade overlap, range circles, tweens, time
    scale for fast-forward, a container-based tray and upgrade popover. Controls: drag and tap on
    touch and mouse. Autopilot: places defenders at the plots with the most path coverage as
    seeds allow, upgrades when rich. Model `waves.ts` (wave plan, beetle stats), `plots.ts` (path
    coverage per plot) and `economy.ts`. Tested: coverage is highest at the bends, wave health
    grows, selling refunds the stated share.

11. **`gravel-rally`: Gravel Rally, a top-down time trial.** A closed stage generated from a
    seeded spline through a forest, three laps against the clock and against your best lap's
    ghost. The car drifts on gravel and grips on tarmac sections. Lead features: the track drawn
    into a RenderTexture once (gravel, tarmac, verge), skid marks stamped into a second fixed-size
    RenderTexture that fades, a camera that follows and rotates with the car's heading, a minimap
    camera, a ghost replay recorded at 20 Hz (capped), particles for gravel spray, checkpoints as
    overlap zones. Controls: arrows or WASD; on touch, hold the left or right half to steer with
    throttle on, both halves to brake. Autopilot: pure-pursuit along the spline's centre line with
    speed planned from curvature. Model `car.ts` (a bicycle model with slip, deterministic step),
    `track.ts` (seeded closed spline, nearest progress, checkpoints) and `ghost.ts` (record and
    replay with a cap). Tested: straight-line acceleration tops out, a lap is detected only after
    all checkpoints, the ghost caps its frames.

12. **`starfall`: Starfall, a bullet-pattern dodger.** A tiny comet must survive a two-minute
    storm of falling sparks (spirals, curtains, aimed bursts, a closing ring), tens of thousands of
    them. Graze sparks for points; three hits and the run ends. Lead features: SpriteGPULayer,
    which holds the whole storm as one static buffer whose members animate on the GPU, so
    nothing is added or removed while it plays. The vertex shader (4.2.1,
    `shaders/src/SpriteGPULayer.vert`) evaluates a Linear animation with `loop: false` as
    `base + amplitude × ((layerTime − creationTime) / duration − delay)`, unbounded both ways. So
    each spark is a member with `creationTime` = its spawn time, `x` and `y` Linear animations
    (base = spawn point, amplitude = velocity × duration, `loop: false`, `yoyo: false`, delay 0),
    and an `alpha` Linear animation with base 0 and a steep amplitude: before its spawn the alpha
    is negative, which draws nothing, and it reaches 1 a few frames after. Expired sparks fly on
    off screen and are never seen again. The model evaluates the same formula on the CPU for the
    sparks alive near now (a sliding window over spawn-sorted members) to test hits and grazes.
    A retry calls the layer's `resetTimer(0)` and resets the window rather than restarting the
    scene, so the buffer is built once per mount; pausing uses `setTimerPaused`. Also: a camera
    bloom, a trail of particles behind the comet, camera shake on hits. Controls: drag
    anywhere to move the comet relative to the finger (touch and mouse), or arrows. Autopilot:
    picks the safest of a ring of nearby points by the sparks' predicted positions a few frames
    ahead. Model `storm.ts` (the pattern schedule → member list, seeded) and `sparks.ts`
    (position at time, active window, hit and graze tests). Tested: the CPU position matches the
    shader's Linear formula above for a member built by `storm.ts`, the window contains exactly the live sparks, a stationary comet
    in a curtain is hit.

## Verifying and landing

The fill-frame move (above) lands first, on its own. Then per batch, as `docs/showcases.md` §
Verifying a batch says: `pnpm check:pkg phaser`;
`/dev/cards.html?pkg=phaser&slugs=<batch>` OK and no CLEANUP-THROW; screenshots of each full view
at 1280 and 390 wide; one interaction per game under touch emulation, checked by its visible
effect (the game leaves attract mode and the HUD changes); a reviewer reads the batch; commit and
deploy the batch on its own. One dev server and one browser slot, since another builder shares
the box. After the last batch, `docs/package-showcase-list.md` marks Phaser `✅ showcases (12)`.
