# number-flow traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to. All read from `src/` at 0.6.2.

- **Properties apply on the next `update()`.** Setting `format`, `locales`, `numberPrefix`,
  `numberSuffix`, `trend` or `plugins` re-renders nothing by itself. Call `flow.update()`
  (no argument keeps the current value) to show the change.
- **`format` and `locales` are compared by identity** (`index.ts`, `update()`). Mutating the
  same options object in place keeps the old `Intl.NumberFormat`; assign a new object.
- **The first `update()` never animates**: it creates the shadow DOM. So does an update while
  the element has no size (`offsetWidth` 0, e.g. `display: none` or not yet in the page) or
  while the document is hidden. Append the element first, then call `update()`.
- **`digits` and `nonce` are read once.** `digits[pos].max` is read when a digit is created
  and `nonce` when the shadow root is built, so set both before the first `update()`.
- **`NumberFlow.defaultProps` is page-wide** (a static on the class every card shares). Never
  assign to it; set timings, trend and the rest on each element.
- **The custom element names are page-wide.** `import 'number-flow'` defines `number-flow`,
  `import 'number-flow/group'` defines `number-flow-group`; `define()` skips a name that is
  taken. An example that defines its own element (from `number-flow/lite`) uses a unique
  `nf-<slug>` name, and that definition outlives the card.
- **Animations need `canAnimate`**: CSS `mod()`, `linear()` easing and `CSS.registerProperty`.
  Without them every update jumps. Lightpanda (laxi) lacks them; check in Chrome (caxi).
- **`trend: 0` turns the `continuous` plugin off**: `continuous.onUpdate` returns early when
  `computedTrend` is falsy.
- **`animated = false` finishes in-flight animations** (it calls `finish()`, not `cancel()`),
  so `animationsfinish` still fires for them.
- **`animationsfinish` fires once for a chain of interrupted updates**: each new update aborts
  the pending finish event and does not dispatch a second `animationsstart`.
