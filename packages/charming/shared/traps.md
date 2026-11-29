# Charming traps (charmingjs 0.1.0)

Read before building an example. Add to it when you hit a new one.

- **Renderers never free themselves.** `cm.webgl()` keeps its WebGL context until the page drops
  it (browsers cap live contexts at ~16, and cards mount and unmount all the time), and
  `cm.terminal()` keeps its grid in the WASM memory every terminal shares. Create every renderer
  as `stage.own(cm.canvas|webgl|terminal({...}))`; cleanup loses the context or frees the backend.
  `test/charming-offline.test.ts` fails a renderer that is not `stage.own()`'d.
- **No loop of its own.** `flow.render()` draws what was appended since the last render and then
  forgets it, so an animation appends a whole frame (start with `cm.clear`) and renders, every
  frame. Use `stage.loop((t) => …)`, which stops on unmount; never a bare `requestAnimationFrame`
  or `setInterval` (the test checks).
- **Pass `dpi: stage.dpi`.** Every renderer defaults to `devicePixelRatio`. Cards use 1, which
  keeps SwiftShader and phones fast. A rect's GLSL `fill(vec2 coord, …)` gets *device* pixels:
  multiply sizes by the same `dpi` you passed (the docs use `devicePixelRatio`).
- **The canvas renderer starts transparent and its default fill is black.** The pane is dark
  (`INK`), so a shape with no `fill` is invisible: give colours, or `cm.clear` to a light paper.
- **WebGL draws only circle, rect, triangle and clear.** No text, line, link, path or point; a
  shape it lacks throws "renderer.x is not a function". Circles and rects blend additively, so on
  a white clear they vanish: clear to black. GLSL attributes need a *number* datum.
- **GLSL: interpolate numbers, never build strings.** `${time}` becomes a uniform (no recompile);
  formatting a number into the source compiles a new program every frame. Write float literals
  as `1.0`, not `1` (GLSL ES has no implicit int-to-float). An interpolated number is replaced by
  a uniform's *name*, so `${n}.0` is a syntax error, and a loop bound must be a literal: loop to a
  constant and `if (i >= ${n}) break;`.
- **Interpolated GLSL functions: one per attribute, used once, with no `${…}` of their own.**
  Each is pasted in as a declaration (twice if interpolated twice: a redefinition error); its
  source is its strings joined with "-", so its own interpolations come out as garbage
  (`webgl/program.js`, "TODO Defined nested functions"); and names are found with one global
  regex whose `lastIndex` carries over, so a second distinct function can fail to resolve.
- **Rect fills run at `precision mediump float`.** That is 16-bit on many phone GPUs: keep
  coordinates near 0..10 and avoid deep zooms; what looks smooth under SwiftShader can band on
  Android.
- **Terminal positions are cells.** `cm.terminal({cols, rows})` sizes the canvas from the font
  (measured from a hidden span), so its pixel size is not `stage.width`: pass `width`/`height`
  to fill the pane, or `cols`/`rows` and let `stage.show()` scale it down. Its renderer draws
  point, link, rect, text, figlet, clear and group, nothing else. `mode: 'double'` doubles each
  cell for emoji and CJK (`wide: true`).
- **figlet fonts.** Only `standard` and `ghost` are bundled. Any other name throws
  ("Synchronous font loading is not implemented for the browser").
- **Pretext measures with the canvas font.** Await `loadInter()` from `shared/fonts.ts` before
  `cm.prepare`/`cm.layoutTextInPath`, and write `fontFamily: INTER` ("Inter Variable"): the docs'
  bare "Inter" is not installed and silently measures a fallback. Layouts are memoised by text
  and font, so a changing path is cheap; `cm.clearPrepareCache()` is page-wide.
- **`cm.html`/`cm.svg` parse markup with `innerHTML`.** Interpolate data through the `${{…}}`
  attribute objects and `${…}` child slots (text nodes are created safely); never splice data
  into the markup string itself.
- **Pointer.** Cards have no pointer: read `stage.pointer(node)` (a scripted path in cards) and
  `stage.press(node, fn)` (random presses in cards) instead of adding listeners by hand.
- **WebGL buffers per frame.** The WebGL renderer creates new buffers on every render and leaves
  them to the garbage collector; keep counts card-sized in `stage.preview`.
- **An array option is indexed by the datum, not the index, when the datum is a number.**
  `valueOf` reads `value[+d || i]`, so `x: [10, 20, 30]` over data `[5, 6, 7]` reads entries 5–7
  (undefined), and `cm.path` with `d: commandsArray` hands one command to each datum ("moveTo:
  2 arguments required"). Wrap a whole-array value in a function: `d: () => commands`.
- **WebGL circle `count` must be `cm.constant(n)`.** A bare number is evaluated per datum into
  an array, and the segment ring is built from it (the docs show a bare number; it breaks).
- **`cm.html`/`cm.svg` slots.** Two slots with nothing between them (`${a}${b}`) or two slots in
  one text node (`${i}. ${name}`) parse as one placeholder and come out NaN: pass an array
  (`${[a, b]}`) or one pre-built string. Falsy children are dropped only for null, undefined
  and false; `0` renders as "0", although the docs say falsy.
- **Terminal cells are ~0.62 em wide and ~1.3 em tall** (measured from the font). To fit a
  fixed `cols`×`rows` grid into the pane, pick the fontSize from both ratios.
- **Canvas defaults.** Circles and polygons fill black unless given a fill; a stroke-only shape
  needs `fill: 'transparent'` (`'none'` throws in the colour parser). `cm.point` is a 1 px
  black-filled circle under its stroke, so stroke colour and `strokeWidth` make it visible.
  `cm.line` takes stroke and width from its first datum and never fills (use `cm.polygon`).
  `rect.rotate` always turns about the centre; `anchor` only moves where `(x, y)` sits.
- **`mapPosition` maps only `x, x1` and `y, y1` by default.** A triangle's `x2`/`y2` stay in
  data units unless you pass `keysX`/`keysY`.
- **Translucent clears leave ghosts.** A `cm.clear` with alpha ≲ 0.1 never fully fades old
  frames (8-bit rounding); use 0.2 or more for trails.
- **`root.data(array)` keeps your array.** `cm.push` and `cm.eachRight` + `splice` mutate it in
  place, which is what makes a particle system work across frames.
