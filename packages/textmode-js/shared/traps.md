# textmode.js traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.

- **Every sketch goes through `stage.own()`** (0.19.0). `textmode.create()` without `canvas`
  appends its canvas to `document.body`; `stage.own(t)` moves it into the pane and calls
  `t.destroy()` on cleanup, which stops the loop, removes input listeners and loses the WebGL
  context (browsers cap live contexts at ~16, and cards mount and unmount all the time).
  `test/textmode-js-offline.test.ts` fails a `textmode.create(` that is not `stage.own(`'d.
- **Spread `stage.size` into `textmode.create()`** (0.19.0). It carries `width`, `height`,
  `pixelDensity` (1 in cards) and `frameRate` (30 in cards). `pixelDensity` has no effect when
  you pass your own `canvas`, so let textmode create it.
- **Coordinates are centred** (0.19.0). `(0, 0)` is the grid's centre and sizes are in cells,
  so size shapes from `t.grid.cols` / `t.grid.rows`: a card at `fontSize: 8` is about 35×25
  cells, a full view at 16 about 45×27.
- **Keyboard listeners are on `window`** (0.19.0). Every mounted sketch hears every key,
  including typing in the gallery's search box. Keep key handlers harmless, and in cards
  drive key-driven examples from a timer instead.
- **Mouse listeners are on the canvas** (0.19.0), and cards have `pointer-events: none`.
  `stage.ghost(t, { path, clickEvery, drag })` sends non-bubbling MouseEvents to the canvas in
  cards only, so mouse handlers and `t.mouse` work there unchanged; it is a no-op in full views.
- **Errors inside `setup`/`draw` show on the canvas's own error layer**, not as a mount throw
  (0.19.0): `/dev/cards.html` reports such a card OK. Look at the card, or check the console.
- **FIGlet ships no fonts** (textmode.figlet.js 1.0.7). `loadFigFont` needs a `.flf` URL, so
  examples parse FIGfont text built in code with `t.parseFigFont(name, flf)`.
- **`t.grid` is typed `TextmodeGrid | undefined`** (0.19.0): it is undefined until the renderer
  is ready. Inside `setup()` and `draw()` it is always set, so write `t.grid!.cols`.
- **`t.grid` is also undefined in mount-time code and early timers** (0.19.0). Do the first layout in
  `t.setup(...)`, and guard `stage.every` callbacks with `t.grid &&`; a mount-time `t.grid!` throws.
- **`applyMatrix()` rejects shear** (0.19.0): only affine rotation/scale/translation matrices; a shear
  throws "only supports affine transform matrices without shear or perspective" on the error layer.
- **Runtime `t.pixelDensity(n)` scales `t.width`, `t.height`, the CSS size and the grid** (0.19.0),
  although the docs say they stay logical. `examples/pixel-density` pins the CSS size to the pane.
- **Colour strings are hex only** (0.19.0). `hsl(...)` throws "Invalid hex color" in `charColor`,
  although the docs say "CSS color strings". Use `colorMode('hsl', …)` with numbers.
- **`TextmodeVector.heading()` returns degrees** (0.19.0), ready for `charRotation()`.
- **`t.movedX`/`movedY` are CSS pixels, not cells** (0.19.0): a cell is in device
  pixels, so multiply by `stage.size.pixelDensity`, then divide by `grid.cellWidth`/`cellHeight`.
- **Custom fonts draw a black cell background** (0.19.0): set `cellColor` to the scene background.
- **Fontsource fonts (Caveat, Kalam) render with glyph tops clipped into the row above** (0.19.0);
  KaTeX's bundled `.woff` fonts (`katex/dist/fonts/…?url`) render cleanly, so the font examples use them.
  Custom-font cells are wide: a card at fontSize 18 fits about 14 columns.
- **The middle dot `·` renders garbled in the default UrsaFont** (0.19.0): use `.` or `,`.
- **Key-driven cards dispatch real `KeyboardEvent`s on `window`** (`keyboard-polling`, `key-events`),
  so every mounted textmode card hears them; the gallery shell itself has no key listeners.
- **`requestPointerLock` is document-wide**: an example that takes it calls `exitPointerLock` on dispose.
- **Wheel input in cards** needs a synthetic `WheelEvent` on `t.canvas` (`stage.ghost` sends mouse events only).
- **`noise()` mirrors negative inputs** (0.19.0): `noise(-x, y) === noise(x, y)`, so a field sampled
  on the centred grid is symmetric about the middle row and column. Offset the inputs (`100 + x * k`).
- **The default font is a 256-glyph code page 437 set** (UrsaFont): no `▁▂▃▅▆▇`, `●`, `▪` or CJK.
  `test/textmode-js-offline.test.ts` fails a glyph literal outside it unless the example loads a font.
- **Colour names are not parsed** (0.19.0): `t.color('lime')` throws, and in print markup `[fg=lime]` and
  `[bg=red]` draw nothing although the docs' own markup examples use `lime` (`yellow` and `cyan` happen to
  work). Write colours as hex strings or numbers everywhere.
- **The default font's extended code points hold its own artwork** (UrsaFont): `█` draws a `┣`-like bar,
  `░` a small ring, the card suits blobs. Look before using one; for solid fills draw a space with a
  `cellColor` (or `[bg=#…]` in markup).
- **A shader glyph index is the glyph's position in `t.font.characters`, not its character code**
  (0.19.0). Look it up (`characters.findIndex(…)`, or the `.color` of `characterMap.get(ch)`, whose
  `.xy` goes into `o_character.rg`). The docs' packing section does not say where the index comes from.
- **`createMaterialShader`, `createShader` and `t.filters.register` take GLSL source** (the docs show
  paths). A `createShader` vertex stage gets `a_position` (xy in -0.5..0.5 for `rect()`) and `a_texCoord`;
  a custom filter gets `u_texture`, `u_resolution`, `v_uv` and writes `out vec4 fragColor`.
- **`t.filters.register()` is async** (textmode.filters.js 1.3.1): await it in `setup()`; filtering
  with the name before it resolves throws.
- **`t.color` has no `.hsl()`** although the docs mention `t.color.hsl(h, s, l)`: it is a method.
- **`figText(text, col, row)` uses centred coordinates** (textmode.figlet.js 1.0.7), like every other
  drawing call; a top-left banner sits at `(-cols / 2, -rows / 2)`.
- **The FIGfont parser strips every trailing endmark from a row** and needs the required code points
  (32–126, then 196, 214, 220, 228, 246, 252, 223) in order. `shared/figfont.ts` builds valid fonts.
  Smushed layout on its solid block font collapses letters together.
- **Inside a layer's `draw()`, `t.grid` is that layer's grid**: read the base one as `t.layers.base.grid`.
- **`textmode.setErrorLevel` is page-wide**: an example that sets it must restore it on dispose.
- **A card left in textmode's error state froze `/dev/cards.html` under SwiftShader** on several runs
  (the full view is fine), so `errors-custom-screen` calls its renderer directly in cards instead of throwing.
- **No `loadVideo` example**: there are no video files. `video-element-texture` feeds a `<video>` from
  `canvas.captureStream()` and reads it with `createTexture`.
- **`pixelDensity` at creation also sizes the grid from the backing store** (0.19.0), not only the runtime
  call: with `pixelDensity: 2`, `t.width` is twice the logical width and `fontSize: 16` draws 8-CSS-px cells
  (145 columns where 72 were meant). Every example passes `fontSize: stage.fontSize(cssPx)`, which
  multiplies by the density (`test/textmode-js-offline.test.ts`); input coordinates stay right either way.
- **The export plugin's panel goes on `document.body`** (textmode.export.js 1.11.2), over the page and outside the
  stage. `shared/export-kit.ts` hides it at once; `t.destroy()` removes it.
- **`toSVG()` exports no glyphs from the default font** (1.11.2), only cell rectangles: it needs a font with
  outlines, so `export-svg` loads a KaTeX `.woff`.
- **`toSVG()` can hang the tab** (1.11.2): a glyph with a contour whose last point is a curve control point sends its
  path loop back to the contour's start for ever, until the tab runs out of memory. Most round glyphs in the KaTeX
  fonts are like that (`o`, `.`, `@`). In KaTeX_Typewriter these are safe: `+,-4HIJKMNUWXYZ[]_kmrvz|`. The export
  panel's SVG format runs the same code.
- **Video export takes `quality`, not `bitrate`** (1.11.2): the guide's `bitrate: 'high'` and `bitrateMode` options
  are not in the types; the API page has it right.

## Showcases

- **Fill mode** (`createStage(el, ctx, { fill: true })`, `shared/fill-stage.ts`). The root fills the mount
  element and follows its resizes: owned sketches get `t.resizeCanvas(w, h)` (logical size, CSS box pinned to
  the root), then `stage.onResize` callbacks run. No caption, hint or bar (`say` does nothing, the control
  factories return null), so a showcase appends its own HTML controls to `stage.root` (z-index 40 and up) in
  the full view only. In the full view the root is focusable (focused on pointerdown): key listeners go on
  `stage.root`, never textmode's window-wide `keyPressed`/`isKeyPressed` (`test/textmode-js-showcases.test.ts`).
- **A touch never reaches the mouse events** (0.19.0): textmode's touch handlers call `preventDefault` and mute
  mouse events for 600 ms after a touch. `stage.pointer(t, { down, move, up })` registers both families and
  follows the first finger. The ghost's synthetic mouse events reach its mouse side.
- **More default-font glyphs are UrsaFont artwork** (0.19.0): `═ ║ ╔ ╬ │ ┼ ▒ ▓ Φ •` draw ropes, zigzags or a
  heart-in-a-box (`│` reads as `\`). Frames and seams are ASCII `+ - |`, solids a space on a `cellColor`.
- **`cellColor` with alpha 0 draws black on the base layer** (0.19.0); it is transparent only on layers above it.
- **`inputGrid` follows the topmost layer** (0.19.0): with a HUD layer of another font size on top, pointer
  coordinates come in the HUD's cells. Call `t.inputGrid(t.layers.base.grid)` in setup.
- **On an even grid `(0, 0)` is not the middle cell** (0.19.0): on 72 columns it is index 35; the left edge is
  `-((cols - 1) >> 1)`, the top `-(rows >> 1)`.
- **`figText` colour resolvers run only for non-blank cells** (textmode.figlet.js 1.0.7), with `cell.col`/`row`
  relative to the text's top-left; `charColor` resolves before `cellColor` for a cell. The resolver is the one
  place that knows where each FIGlet cell landed, so hit-tests record positions there.
- **`TextmodeFigFont`'s static parser is minified in the bundle** (1.0.7): node tests can't call it and bring
  their own FIGfont parser.
- **Material shaders on 3D primitives get no usable UVs or normal** (0.19.0): on a box `v_uv` is
  `(a_position.z, 0)` and `v_normal` is always `(0, 0, 1)`. Take the face normal from
  `cross(dFdy(v_worldPosition), dFdx(v_worldPosition))`. A material shader's output is not lit by
  `pointLight`: it lights itself.
- **Lights** (0.19.0): point lights set before any `translate` stay in screen space, and `z ≈ 3` pools light on
  flat cells. `noLights()` cannot be undone within a layer's draw (lit shapes first, emissive after); light
  colours clamp at 255. Point lights did not visibly light a ground of thin boxes in `night-city` (unisolated).
- **`mouseScrolled` does not cancel the wheel** (0.19.0): call `d.originalEvent.preventDefault()` or the page
  scrolls as the piece zooms.
- **A conversion shader's palette index is the position in `texture.characters(...)`**, not in the font, and a
  `discard` leaves the cell beneath untouched (0.19.0). A transparent source canvas converts as black.
- **The showcase guard wants `signal` written inside each `addEventListener(...)` call**: an options variable
  named otherwise fails it.
