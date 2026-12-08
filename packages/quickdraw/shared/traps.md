# @quickdrawjs/core traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.

- **`setStyle` restyles the selection** (0.3.0). With shapes selected it rewrites their props (one
  undo step each call); only with an empty selection does it set the pen for the next shape. The geo,
  arrow and line tools select the shape they just made, so a script that draws, then picks the next
  colour, recolours the previous shape. Call `editor.setSelection([])` before `setStyle` when you mean
  the pen.
- **Pointerdown focuses the board container** (0.3.0). `_pointerDown` calls `container.focus()`,
  which would pull focus from wherever the reader is typing. `shared/ghost.ts` masks `focus` for its
  scripted presses; never dispatch pointer events on a board some other way. The `text` and `note`
  tools (and double-click) open a focused textarea on release, so the ghost never uses them: make
  text and notes as records.
- **`store.clear()` leaves the undo stacks alone** (0.3.0). After `clear('remote')` the old undo
  entries still point at removed records, and history keeps growing across a looped card. Reset a
  take with `editor.clearBoard()` (one undoable step) and count history from the take's start.
- **Synthetic pointer events work** (0.3.0). The editor listens on its container, reads
  `clientX/clientY` against the container's rect, and ignores `setPointerCapture` failures, so
  `new PointerEvent(...)` dispatched on `editor.canvas` drives every tool. `getCoalescedEvents()` is
  empty on them; the draw tool falls back to the event itself. A `pointerType: 'pen'` press arms
  pen mode for the rest of the board's life (palm rejection: touch then pans, never draws).
- **`loadSnapshot` always clears undo history** (0.3.0). The `source` argument only changes what
  listeners see ('remote' or 'user'); the store empties `undos` and `redos` after either, so the docs'
  "'remote' keeps the load out of undo" is true only because nothing survives. `applyDiff(diff, 'user')`
  is the call that adds an undo step, and `applyDiff(diff, 'remote')` leaves history alone. An empty
  snapshot, `loadSnapshot({ document: { store: {} } }, 'remote')`, is the way to reset a looped take.
- **`readonly: true` hides the toolbar for good** (0.3.0). `createQuickdraw` builds the UI with
  `hidden: hideUi || readonly`, so `editor.setReadonly(false)` leaves it hidden until `ui.setHidden(false)`.
  A read-only board also ignores the wheel, so it cannot pan or zoom either.
- **A bare `Editor` does not set `data-qd-theme`** (0.3.0). Only `createQuickdraw` and `setTheme` write
  it, so `new Editor({ theme: 'dark' })` has a dark canvas inside light-styled chrome (the corner mark
  stays dark grey) until you set `container.dataset.qdTheme = editor.theme.id` yourself.
- **One stroke is dozens of diffs** (0.3.0). The pen updates the same record on every pointermove, each
  its own transaction, so a `store.listen` sync sends one message per move (about 60 for a 1s stroke), not
  one per stroke. Undo still takes the whole stroke: the history batch composes them.
- **⇧0 and ⇧1 depend on the layout** (0.3.0, read from the source, not tried on real keyboards). The key
  handler matches `'!'` for Shift+1 and `'0'` for Shift+0, but a US keyboard reports `')'` for Shift+0, so
  "reset to 100%" only fires where Shift+0 still reports `'0'`. A scripted `key('1', { shift: true })`
  hits the select-tool key `1` first: use `key('!', { shift: true })` for zoom to fit.
- **`setTool` clears the selection** (0.3.0) unless the tool is `select`, so a shape made with the geo
  or arrow tool is deselected the moment you pick the next drawing tool.
- **Pen mode only auto-arms once, and a lone finger then does nothing** (0.3.0). The first stylus
  contact calls `setPenMode(true)`; after `setPenMode(false)` a later pen stroke does not re-arm it
  (`_penSeen` sticks), so call `setPenMode(true)` yourself. In pen mode a single touch neither draws nor
  pans: only two fingers steer the camera (a pinch), which is what palm rejection means here.
- **`store.minZ()` and `maxZ()` start from 0** (0.3.0). With every z positive, `minZ()` is 0, not the
  lowest z, and `sendToBack` hands out 0, -1, -2 ... Deleting an image shape leaves its asset record in
  the store: assets are never collected, so `size` stays one above the shape count.
- **`followBounds` cover-fits** (0.3.0). It fills the whole view with the rectangle (the larger of the
  two zoom ratios), cropping the long side, unlike `fitContent`, which letterboxes. Pad the bounds you
  pass if you want the shape to sit inside the frame.
- **`setTheme` to the current theme does nothing** (0.3.0), so on a bare `Editor` already in `'dark'`
  `setTheme('dark')` still leaves `data-qd-theme` unset; only a real change writes the attribute.
