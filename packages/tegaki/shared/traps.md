# tegaki traps

What surprised you while building this gallery: docs claims that are wrong for the
installed version, page-wide state, cleanup the library does not do. One entry each,
newest last, with the version it applies to.

- **The shaper is page-wide (1.1.0).** `TegakiEngine.registerShaper` keeps one factory per
  page, and `registerShaper(null)` clears the shaper cache for every engine. `shared/setup.ts`
  (imported by the stage) registers harfbuzz once; examples never call it. Opt one engine
  out with `shaper: false`. Shaping is async: the first layout is unshaped and
  `onChangeTimeline` fires again once harfbuzz is ready, so read `engine.duration` there.
- **No bundled font has more than one weight (1.1.0).** The renderer API page shows
  `bundleWeights(caveat) // [400, 700]`, but every `tegaki/fonts/*` bundle has one face
  (`bundleWeights(caveat)` is `[400]`), so `font-weight: 700` draws the 400 strokes. Faces
  come only from studio or generator bundles.
- **Plugin names are page-wide (1.1.0).** `registerPlugin` replaces a factory already
  registered under the same name, for every engine on the page. Register the built-in
  factories freely (it is idempotent), and give every `createPlugin` a name no other example
  uses; `test/tegaki-offline.test.ts` checks it.
- **Font size comes from the container (1.1.0).** The engine reads `font-size`, `line-height`,
  `color` and `letter-spacing` from the element you pass it, and wraps to its width. Set
  `container.style.fontSize` in main.ts; the stage's pane defaults (34px in cards, 64px in full
  view) only stop an unsized pane from collapsing.
- **One tag name per page (1.1.0).** `registerTegakiElement()` skips a tag that is already defined, so
  every example may call it. A second, custom name (`registerTegakiElement('my-handwriting')`) throws
  "this constructor has already been used with this registry", and registering it first makes every
  later `registerTegakiElement()` throw, so the gallery has no custom-tag example. The element
  destroys its engine when removed, which the stage does on dispose.
- **`timing.charDuration` does not exist (1.1.0).** The web-components page shows
  `engine.update({ timing: { charDuration: 0.5 } })`; `TimelineConfig` has `glyphGap`, `wordGap`,
  `lineGap`, `unknownDuration`, `strokeEasing`, `glyphEasing`, `deferDots` and `stagger` only.
- **CSS time on `<tegaki-renderer>` reads its inner container (1.1.0).** `--tegaki-progress` set on the
  host element does nothing: the engine writes the property inline on its own container in the shadow
  root. Animate `el.engine.element` (`element.animate({ '--tegaki-progress': [0, 1] }, …)`).
- **Subset bundles miss characters (1.1.0).** Caveat's stroke set is ASCII only (accented letters fall
  back to the full font, unanimated); Klee One lacks 世 and 界, Nanum Pen Script lacks 녕. Check a
  phrase's characters against the bundle's `glyphData` keys before using it.
- **`createBundle` drops `glyphDataById` and `features` (1.1.0)**, so a rebuilt bundle takes the
  unshaped path even with the shaper registered.
- **`deferDots` only moves strokes the generator tagged (1.1.0).** Caveat's `i` has none; Amiri's dotted
  letters (ب ث خ ن …) do, so show it with Arabic.
- **The default stroke easing is ease-out quad (1.1.0).** `TimelineConfig.strokeEasing`'s comment says
  ease-out exponential (`1 - 2^(-10t)`); `lib/easings.ts` uses `1 - (1 - t)²`, as the CLI page says.
- **`exportSVG` embeds fonts only when it must (1.1.0).** It adds `@font-face` data only for characters
  drawn from the fallback font, or for clip-to-text without glyph outlines; with the shaper registered a
  plain export is the same as `toSVG()`. `export-svg-download` adds a ★ (not in Caveat) to show it.
- **`engine.element.offsetLeft/Top` are not pane coordinates (1.1.0).** To place DOM at a stroke's `head`,
  subtract the pane's `getBoundingClientRect()` from the engine element's.
