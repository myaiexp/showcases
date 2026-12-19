# Showcases

A showcase is an original piece built to show what a library can really do, by composing
its features into something finished: a product UI, a generative poster, a game, a scroll
story. Showcases are each package's **primary content**. The package page opens on them,
and the docs ports (reference examples, one docs feature each) sit beneath under
"Reference". A docs port is never a showcase, however polished.

## Files and contract

A showcase is an example folder `packages/<pkg>/examples/<slug>/` whose metadata file is
`showcase.ts` (not `meta.ts`). Scaffold one with `pnpm new-showcase <pkg> <slug> "<Title>"`.

```ts
export default defineShowcase({
  title, summary,
  tags,   // the library APIs it composes; the package page's search matches them
  docs,   // vendored docs files whose APIs it uses; never empty
  added,
  audio?, // as for examples
});
```

It has no `section` and no `provenance`. The registry lists it under the reserved section
`'Showcases'` (`SHOWCASES` in `src/types.ts`), which sorts first, and `lead` orders
showcases among themselves. No package may name a docs section "Showcase" or "Showcases":
reference examples that were once grouped that way are now "Highlights". The kind comes
from the file name, so code that reads metadata by path goes through `test/meta-file.ts`
(`metaFileOf`, `isMetaFile`).

`mount()` is the same contract as any example (pattern.md § Contracts), and every gallery
rule holds: cleanup stops everything, the preview is alive without input and sends no
network request and plays no sound, the CSS is one block under `[data-example]`, there is
no `@keyframes`, and each file is ≤300 lines with a header line. A showcase may span several
files (scene, data, input) with `main.ts` the readable entry. All of them are shown as source.

A showcase runs for minutes and reacts to input, so its bookkeeping must not grow:

- **Don't let a long-lived scope collect per-input animations.** A library scope or context
  keeps everything created inside it until it is reverted. Create only long-lived things in
  it; run transient animations outside it and track them.
- **A tracked set must drop animations that ended any way, not only completed ones.** In
  many engines an animation that a later one overrides is cancelled and never reports
  completion, so pruning on completion alone leaks one entry per overlap. Or keep one handle
  per channel and stop it before starting the next.
- **Measure text after fonts load.** base.css loads a webfont, so on a first visit a text
  splitter or layout can run before the font arrives and measure the fallback. Build line
  work after `document.fonts.ready`, guarded against unmount.
- **Keys belong to the piece.** Listen on a focusable root (`tabindex="0"`, focused on
  click), never on `document`.

Each library's own form of these rules is in its [package-rules.md](package-rules.md) entry.

Purity holds too (CLAUDE.md § Purity rule): the builder reads `packages/<pkg>/docs/` and
`node_modules/<npm>/` only, never community examples or the official demo gallery. Original
means original.

## Sizes

- **Card:** the showcase grid's cards are about 520–700 × 320 on a desktop and the full
  width × 320 on a phone. `/dev/cards.html` mounts a showcase in a 560 × 320 box.
- **Full view:** the stage has no padding, and the mount element is
  `min(78vh, 720px)` tall (at least 420px) and as wide as the content column (up to
  1200px).

So a showcase sizes itself from `el` (`clientWidth`/`clientHeight`, and a `ResizeObserver`
when the layout depends on it), never from fixed numbers.

## Quality bar

A showcase:

- composes at least three of the library's modules or major features;
- responds to input in the full view (pointer, drag, keys, scroll or its own controls),
  with touch working as well as a mouse;
- lays out well at 360px and at 1200px wide;
- keeps its own DOM bounded (pooled particles, no growth over time) and holds a smooth
  frame rate on a mid-range phone;
- reads as a finished piece: a deliberate palette and type, no placeholder text, no debug
  chrome. Controls, where it has any, are part of the design.

## Verifying a batch

1. `pnpm check:pkg <pkg>`.
2. `/dev/cards.html?pkg=<pkg>&slugs=<batch>` reads OK for each card, and `__cards.unmount()`
   reports no CLEANUP-THROW.
3. Screenshots of each full view at 1280 and 390 wide, looked at, plus one scripted
   interaction per piece (drag, click or key) checked by its visible effect.
4. A reviewer reads the batch's code against this bar.
5. Commit and deploy the batch on its own.

## Which packages next

`package-showcase-list.md` § Showcases ranks the built packages for showcase work. A new
package's work is not done when its reference gallery ships: its showcases follow.
