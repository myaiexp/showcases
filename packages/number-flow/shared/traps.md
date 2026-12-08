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
- **`continuous` and `Plugin` are missing from the root's types** (0.6.2 packaging):
  `dist/lite.d.ts` says `export * from './plugins'`, which TypeScript resolves to the JS file
  `dist/plugins.js` before the `dist/plugins/` folder's `index.d.ts`. Runtime is fine. Import
  them from the package's own `number-flow/plugins` entry (same module at runtime).
- **`flow.format` is `Format`, not `Intl.NumberFormatOptions`**: notation without
  `scientific`/`engineering`. Type a variable or parameter as `import type { Format } from 'number-flow'`.
- **`update()` takes numeric strings at runtime, but not in the types**: `Value` is derived from
  `formatToParts`'s parameter, which this repo's TS lib types without strings. Cast
  (`'0.3' as unknown as Value`) where an example passes an exact decimal string.
- **A timing property replaces the whole default object.** Assigning `transformTiming`
  (or `spinTiming`, `opacityTiming`) without an `easing` drops the default spring `linear(...)`
  for plain linear motion; always pass an easing. With `spinTiming` unset, spins follow
  `transformTiming`, its `delay` included.
- **`prefersReducedMotion` is `null` outside a browser** (typed `MediaQueryList | null`): use `?.matches`.
- **`renderInnerHTML()` markup needs `setHTMLUnsafe()`** (or the HTML parser): assigning it to
  `innerHTML` leaves its `<template shadowrootmode>` inert, so nothing hydrates into a shadow root.
- **Text inside the shadow root ignores `background-clip: text` on the host**: gradient text
  set on `<number-flow>` comes out transparent. Use a solid `color`, or style `::part()`s.
- **Borders and backgrounds on the element jump instead of scaling** (the docs' limitation);
  put them on a wrapper, which needs its own width animation to follow.
