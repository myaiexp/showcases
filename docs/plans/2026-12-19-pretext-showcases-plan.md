# Pretext Showcases Implementation Plan

**Goal:** Eight Pretext showcases (design: `docs/plans/2026-12-19-pretext-showcases-design.md`),
built and deployed in two batches of four.

**Architecture:** Each piece is `packages/pretext/examples/<slug>/` with `showcase.ts`, a
readable `main.ts`, and helper files. Its Pretext logic that needs no DOM (row intervals,
fitting, word placement, pagination, virtual offsets) lives in a pure module the piece's
vitest test drives with a stubbed `OffscreenCanvas`; painting and input live in the other
files. One shared module, `packages/pretext/shared/fonts.ts`, loads the webfonts.

**Tech Stack:** TypeScript, `@chenglou/pretext` 1.0.0 (`.` and `./rich-inline`), DOM and Canvas
2D, vitest + happy-dom, `@fontsource-variable/inter`, `@fontsource/lora`.

---

## Rules for every piece task

- Read first: `docs/showcases.md`, `docs/pattern.md` § Contracts / Preview cards / Styles,
  CLAUDE.md § Purity rule and § Rules that bite, the design doc's "Shared rules for every
  piece" and the piece's own entry. Pretext's API: `packages/pretext/docs/repo/README.md`
  and `node_modules/@chenglou/pretext/dist/*.d.ts` only. No other examples or demos, from
  anywhere, may be read; other pieces in this repo are fine for repo conventions only.
- Scaffold with `pnpm new-showcase pretext <slug> "<Title>"`. Fill `showcase.ts`: `summary`
  (two or three sentences on what it does and what to try), `tags` (the Pretext functions it
  actually calls), `docs: ['repo/README.md']`, `added: '2026-12-19'`.
- Fonts: `await loadFonts()` from `../../shared/fonts.ts`, then `if (signal.aborted) return () => {}`.
  Font strings use `SANS` / `SERIF` from that module.
- Files ≤300 lines, a one-line header comment each; `style.css` is one block under
  `[data-example='pretext/<slug>']`, no `@keyframes` (animate with `element.animate` or rAF).
- Cleanup stops every rAF, timer, observer and listener, and `setLocale()` where the piece
  set one. Pooled DOM; no growth over minutes of use.
- Verification for the subagent: `pnpm check:pkg pretext` passes. No dev server, no browser.

## Test stub

`test/pretext-stub.ts` (Task 0; not a `*.test.ts`, so vitest only imports it) installs,
before Pretext's first `prepare`, a global `OffscreenCanvas` whose `getContext()` returns
`{ font, measureText(text) }`. The px size is parsed from `font` with `/(\d+(?:\.\d+)?)px/`;
width = (graphemes that are not a space × 0.5 + spaces × 0.25) × size, for any grapheme
(a soft hyphen or `-` included). It exports `resetPretext()`, which calls `setLocale()`
and `clearCache()`; tests call it in `beforeEach`. Tests import the stub first, then the
piece's pure module, and run in the default (happy-dom) environment. In `16px X`, "abcd"
is 32px. Expectations that depend on widths are derived from Pretext's own answers
(`layoutWithLines`, a line's `width`) where possible, not hand-computed.

### Task 0: shared fonts, test stub, package wiring [Mode: Direct]

**Files:**
- Create: `packages/pretext/shared/fonts.ts`, `test/pretext-stub.ts`, `test/pretext-offline.test.ts`
- Modify: `packages/pretext/package.ts` (`lead`, added per batch as slugs exist — the
  integrity test may reject unknown slugs); add a Pretext entry to `docs/package-rules.md`

**Contracts:**
- `export const SANS = 'PxInter'; export const SERIF = 'PxLora';`
- `export function loadFonts(): Promise<void>`: memoised; adds every `FontFace` to
  `document.fonts` before `load()`; Inter latin / latin-ext / greek with `unicodeRange`,
  Lora 400 / 400 italic / 700 latin + latin-ext with `unicodeRange`; calls `clearCache()`
  once after the first load completes.
- `test/pretext-offline.test.ts`: over `exampleSources('pretext')` filtered to showcase
  folders (`existsSync(packages/pretext/examples/<slug>/showcase.ts)`), so reference
  examples are not scanned: no `fetch(`, no `XMLHttpRequest`, no `http(s)://` except the
  W3C namespace strings (stripped first, as `test/paper-js-offline.test.ts` does); a
  showcase whose files call `setLocale(` with an argument also calls `setLocale()` with none.

**Verification:** `pnpm check:pkg pretext`.

### Task 1: broadsheet [Mode: Delegated]

**Files:** `packages/pretext/examples/broadsheet/` — `showcase.ts`, `main.ts`, `story.ts`
(text with soft hyphens), `flow.ts` (pure), `page.ts` (DOM build, line pool), `figures.ts`
(SVG disc, pull quote, drag), `style.css`. Test: `test/pretext-broadsheet.test.ts`.

**Contracts (`flow.ts`):**
- `type Obstacle = { kind: 'circle'; cx: number; cy: number; r: number } | { kind: 'rect'; x: number; y: number; w: number; h: number }`
- `freeIntervals(colX: number, colW: number, top: number, bottom: number, obstacles: Obstacle[], gutter: number, minW: number): Array<[number, number]>`
- `flowColumns(paragraphs: PreparedTextWithSegments[], cols: Array<{ x: number; w: number }>, top: number, bottom: number, lineHeight: number, obstacles: Obstacle[], opts: { indent: number; dropCap?: { w: number; lines: number } }): { lines: Array<{ col: number; para: number; x: number; y: number; w: number; text: string; justify: number }>; overflow: boolean }` — `indent` applies to every paragraph's first line except the first paragraph's; `dropCap` narrows the first paragraph's first `lines` rows from the left. `justify` is the word-spacing in px: (slot `w` − line `width`) / inner gaps, the gaps counted from `kinds` (`'space'` segments inside the range, not one hanging at its end); 0 on a paragraph's last line or a line without gaps.
- `fitHeadline(text: string, font: (px: number) => string, maxWidth: number, maxLines: number, minPx: number, maxPx: number): { px: number; width: number }`

**Test cases:** a circle in the middle of a column yields two intervals for a row through
its centre and one for a row above it; an interval narrower than `minW` is dropped; with no
obstacles, `flowColumns` gives the same line texts as `layoutWithLines` at the column width;
text continues into the second column when the first is full (the second column's first
line starts where the first column's last ended); `overflow` is true when the text is longer
than the columns hold; `fitHeadline` returns the largest size with ≤ `maxLines` lines, and a
width no wider than `maxWidth` with the same line count.

**Commit after passing.**

### Task 2: messenger [Mode: Delegated]

**Files:** `packages/pretext/examples/messenger/` — `showcase.ts`, `main.ts`, `thread.ts`
(seeded generator, phrase bank), `measure.ts` (pure: items, heights, offsets), `list.ts`
(virtual list, pool, anchor), `composer.ts`, `search.ts`, `emoji.ts` (SVG icons in code),
`style.css`. Test: `test/pretext-messenger.test.ts`.

**Contracts (`measure.ts`):**
- `type Fonts = { text: string; bold: string; chip: string; chipPad: number; emoji: number }` (chipPad = the chip's horizontal padding + border, both sides; emoji = box width).
- `EMOJI: Record<string, string>` in `emoji.ts` (code → SVG markup); codes not in it stay text.
- `toItems(text: string, fonts: Fonts): Array<RichInlineItem | RichInlineBox>` — `@name`,
  `#tag` → `{ text, font: chip, break: 'never', extraWidth: chipPad }`; `:code:` in `EMOJI` → `{ width: emoji }`; `**bold**` → bold items; the rest text items.
- `composerHeight(text: string, font: string, width: number, lineHeight: number, maxLines: number): { height: number; scroll: boolean }` — `layout(prepare(text, font, { whiteSpace: 'pre-wrap' }))`'s line count, plus one when `text` is empty or ends with `\n`, capped at `maxLines`.
- `bubbleSize(prepared: PreparedRichInline, maxWidth: number, lineHeight: number, pad: { x: number; y: number }): { width: number; height: number; lines: number }` — width `min(ceil(maxLineWidth), maxWidth) + 2·pad.x`.
- `class Offsets` — `push(h)`, `prepend(hs: number[])`, `set(i, h)`, `top(i)`, `total`, `indexAt(y)` (binary search).

**Test cases:** a short message's bubble is narrower than `maxWidth` and has one line; a
long one has width `maxWidth + 2·pad.x`; a mention never splits across lines; `indexAt`
returns the message whose span holds `y`, including at exact boundaries; `prepend` shifts
every later `top` by the prepended sum; composer height for `''` and for `'a\n'` is one
line more than `layout(prepare(t, font, { whiteSpace: 'pre-wrap' }), w, lh)` reports (README),
and a ten-line text is capped with `scroll: true`.

**Commit after passing.**

### Task 3: spring-type [Mode: Delegated]

**Files:** `packages/pretext/examples/spring-type/` — `showcase.ts`, `main.ts`, `passages.ts`,
`targets.ts` (pure), `springs.ts` (physics, sleep when settled), `ui.ts` (handle, alignment,
tracking, next), `style.css`. Test: `test/pretext-spring-type.test.ts`.

**Contracts (`targets.ts`):**
- `type Align = 'left' | 'center' | 'justify' | 'balance'`
- `wordTargets(prepared: PreparedTextWithSegments, width: number, lineHeight: number, align: Align, letterSpacing: number): { words: Array<{ seg: number; text: string; x: number; y: number }>; width: number; height: number }`
- `balancedWidth(prepared: PreparedText, maxWidth: number): number`

**Test cases:** left-aligned word x equals the sum of preceding advances (width + letterSpacing)
on its line; centred lines are centred on the line's `width`; justified non-final lines end
at `width` (last word's x + its width within 0.5px); `balancedWidth` keeps the line count of
`maxWidth` and is ≤ it; the same short one-line text prepared with `{ letterSpacing: 2 }` and
without: the k-th word's x differs by 2 × (segments before it), derived from both handles.

**Commit after passing.**

### Task 4: calligram [Mode: Delegated]

**Files:** `packages/pretext/examples/calligram/` — `showcase.ts`, `main.ts`, `shapes.ts`
(polygons resampled to 96 points, deformation by 8 handles), `texts.ts`, `pour.ts` (pure:
row spans, pour, fit), `paint.ts` (canvas, paper texture), `ui.ts`, `style.css`.
Test: `test/pretext-calligram.test.ts`.

**Contracts (`pour.ts`):**
- `rowSpans(poly: Array<[number, number]>, top: number, bottom: number, minW: number): Array<[number, number]>`
- `pour(prepared: PreparedTextWithSegments, poly, lineHeight: number, minW: number): { lines: Array<{ x: number; y: number; slot: number; text: string; words: Array<{ text: string; x: number }> }>; done: boolean }`
- `fitSize(text: string, font: (px: number) => string, poly, lineHeightRatio: number, min = 9, max = 40): number`

**Test cases:** a square polygon gives one span per row equal to its width; a concave
(crescent) row gives two spans; every poured line's words lie inside its slot; justified
lines end at the slot's right edge; with a 300 × 300 square and a 400-word text, `fitSize`
returns a size where `done` is true and size + 1 is not done (or `max`).

**Commit after passing.**

### Tasks 5–8: batch 2 [Mode: Delegated]

`pocket-reader`, `groove`, `word-breakout`, `locale-lab` follow the same shape: pure module
with a `test/pretext-<slug>.test.ts`, painting and input apart. Pure contracts:

- pocket-reader `paginate.ts`: `paginate(book: Paragraph[], page: { w: number; h: number }, type: TypeSpec): Page[]` with `Page = { start: { para: number; cursor: RichInlineCursor }; lines: PageLine[] }`, and `pageOf(pages, pos: { para: number; item: number; offset: number }): number`. Tests: no page holds a lone first or last line of a multi-line paragraph; every paragraph's text appears once in order across pages; `pageOf` after a type-size change finds the page whose lines contain the position.
- groove `press.ts`: `press(prepared, rings: number[] /* radii */, gapAngle: number, letterSpacing: number): Ring[]` with words carrying `angle`. Tests: inner rings hold no more text than outer; word angles increase along a ring and the last word ends before 2π − gap.
- word-breakout `wall.ts`: `buildWall(words: string[], alive: boolean[], area, font) : Brick[]` keyed by word index; `fitWallSize`. Tests: removing a word keeps every other word's index and reflows (later words move left or up, never down past the wall); the wall fits the area.
- locale-lab `fit.ts`: `fitButton`, `middleTruncate`, `clampLines`, `balanceTitle`, `badgeRows`, returning the outcome (`fits | shrunk | wrapped | truncated | clamped`) plus what to paint. Tests: each policy's outcome at a wide and a narrow width; truncation keeps both ends and its width ≤ max; clamp's last line ends with "…" and ≤ max.

The detailed specs are the design doc's entries; the batch-2 briefs are written when batch 1
lands, with what batch 1 taught.

### Task 9 (per batch): verify, review, land [Mode: Direct]

1. `pnpm check:pkg pretext`.
2. One `pnpm dev`; `/dev/cards.html?pkg=pretext&slugs=<batch>` reads OK for each card and
   `__cards.unmount()` reports no CLEANUP-THROW.
3. caxi screenshots of each full view at 1280 and 390 wide, looked at; one scripted
   interaction per piece with touch emulation on, checked by its visible effect.
4. A `reviewer` reads the batch's code against `docs/showcases.md`'s bar.
5. Commit, `deploy`. After batch 2, mark Pretext `✅ showcases (8)` in
   `docs/package-showcase-list.md` and deploy with `--update`.

---
## Execution
**Skill:** Subagent Dev (if included in your instructions)
- Mode A tasks: orchestrator implements directly
- Mode B tasks: Dispatched to subagents, two at a time
