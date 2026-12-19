# Pretext showcases

Date: 2026-12-19. Mase asked for proper Pretext showcases: original pieces that show what the
library can really do when its parts are combined, not docs ports. They follow the showcase
kind (`docs/showcases.md`: `showcase.ts`, the wide 320px cards, the quality bar, per-batch
verification). This doc covers what is specific to Pretext: what the set must show, the one
shared module, and the pieces.

## What Pretext is good at, and what the set must show

Pretext answers layout questions about text with arithmetic: `prepare` measures a text's
segments once with canvas, and every later question (how tall at this width, where does
each line end, how wide is the widest line, what fits in this row) costs no DOM read and no
reflow. Its parts:

- **Height and stats**: `layout`, `measureLineStats`, `measureNaturalWidth`.
- **Lines**: `layoutWithLines`, `walkLineRanges`, `layoutNextLineRange` /
  `layoutNextLine` with a different width per row, `materializeLineRange`, cursors.
- **Segments**: `prepareWithSegments` exposes `segments`, `kinds` and `widths`, enough to
  place each word of a line yourself.
- **Rich inline**: `prepareRichInline` lays mixed fonts, atomic chips (`break: 'never'`,
  `extraWidth`) and boxes (`{ width }`) out as one paragraph; `measureRichInlineStats`,
  `walkRichInlineLineRanges`, `layoutNextRichInlineLineRange`, `materializeRichInlineLineRange`.
- **Options**: `whiteSpace: 'pre-wrap'`, `wordBreak: 'keep-all'`, `letterSpacing`, soft
  hyphens, `setLocale`, `clearCache`.

Because layout is that cheap, it can run on every pointer move or animation frame. That is
what the reference gallery (one call per card, mostly static) undersells and what the set
leads with: text that reflows live around things you drag, shapes you reshape, widths you
pull, and whole books or chat histories laid out before anything is painted. The pieces
paint to the DOM and to Canvas, and each composes at least three of the parts above.

## Shared module: `packages/pretext/shared/fonts.ts`

Every piece sets text in named webfonts, and Pretext must measure the loaded face, not the
fallback. One `loadFonts(): Promise<void>` (memoised, like `packages/paper-js/shared/fonts.ts`)
adds `FontFace`s to `document.fonts` before loading them (the README's Safari caveat) and
resolves when all have loaded:

- `Inter` (variable `100 900`): the latin, latin-ext and greek subset files of
  `@fontsource-variable/inter`, each with its `unicodeRange` (copied from the package's
  `index.css`), so the localisation piece's Polish and Greek strings measure in Inter.
- `Lora` 400, 400 italic, 700 (latin + latin-ext).

The faces are registered under their own family names, `PxInter` and `PxLora` (exported as
`SANS` and `SERIF`), not `Inter` and `Lora`: `packages/paper-js/shared/fonts.ts` registers
`Inter` with the latin file and no `unicodeRange`, and two same-named face sets in one visit
would let face order decide which file a Greek letter comes from.

After its first load it calls `clearCache()` once: another gallery example may have prepared
text in these families with fallback widths earlier in the visit (README, `clearCache`).
Pieces `await loadFonts()`, then return early if `signal.aborted`. Family names are plain
single words, so font strings read `500 15px PxInter`. No other shared code:
the pieces' Pretext calls are what each piece is about, so they stay in the piece's own
files, shown as source.

`docs/package-rules.md` gains a Pretext entry: `setLocale` and `clearCache` are page-wide
(a piece that calls `setLocale(x)` calls `setLocale()` on cleanup), and showcases load fonts
through `shared/fonts.ts`.

## Shared rules for every piece

- **Sizing**: the root is `width: 100%; height: 100%` inside `el` (whose height is definite in
  cards and the full view). Layout reads `el.clientWidth/clientHeight` and a
  `ResizeObserver` on `el` re-lays out on change, ignoring 0 sizes and unchanged sizes. Every
  piece lays out well from 340 × 320 (a phone card) to 1200 × 720.
- **Prepare once, lay out often**: `prepare*` runs when text, font or options change, never
  per frame or per pointer move. Prepared handles for a set of font sizes are memoised in a
  `Map` keyed by text × font string (× locale where a piece sets one), bounded per piece
  (cleared when it passes 256 entries); locale-lab sizes its own (below).
- **Painting what Pretext laid out**: DOM lines are absolutely positioned elements set in the
  exact font string, `white-space: pre`, one per line (or per fragment for rich inline,
  painted per README: `never` items as `inline-block; white-space: nowrap`, `line-height: 1`
  on items). Line and fragment elements are pooled and reused, so the DOM stays bounded.
  Canvas lines use `ctx.font` = the same string.
- **Justification** where a piece justifies, except a paragraph's last line and a line with
  no inner gap: slack = slot width − the line's `width`; gaps = the line's space segments
  that do not hang at its end (from `kinds`, or for rich inline the fragments' `gapBefore`
  count plus the spaces inside their text). DOM lines set `word-spacing: slack / gaps px`
  on the line element (`white-space: pre` does not justify with `text-align`, and
  word-spacing is deterministic); rich-inline gaps are painted as space characters inside
  the fragment elements (README), which inherit it. Canvas lines place words and add
  slack / gaps after each gap.
- **Placing words from segment widths**: a segment's advance is `widths[i]` plus the
  `letterSpacing` the text was prepared with (README: the spacing after a segment's last
  letter is not in its width). A line that starts or ends inside a segment, or ends at a
  soft hyphen, is measured from its materialised text. Centring and justification use the
  line's own `width`, never a sum.
- **Input**: pointer events with `touch-action: none` on drag surfaces, so touch and mouse
  behave the same. Keys on a focusable root (`tabindex="0"`, focused on pointerdown), each
  with an on-screen control too. Cleanup removes every listener, observer, timer and rAF.
- **Preview** (`ctx.preview`, no input, 560 × 320 or a phone-width card): each piece animates
  its own idea on a loop (scripted drags, a breathing width, a scripted game), with no
  control panels beyond what reads as part of the design, no network, no sound.
- **Text** is original, written for each piece (no quoted literature), stored in a `data.ts`
  or `text.ts` file.

## The set (eight, two batches)

### Batch 1

1. **`broadsheet`: a newspaper front page that reflows around what you drag.** A masthead
   ("The Meridian Ledger", PxLora 700), a dateline rule, a kicker and a headline fitted by
   binary search over font size (largest size at which the headline takes at most three
   lines, `measureLineStats`) and then balanced (narrowest width keeping that line count,
   `walkLineRanges`). A rich-inline byline (`prepareRichInline`: name in Inter 600, a
   "6 min read" chip as a `never` item with `extraWidth`). The story runs in N columns
   (N from the width: one at 360, up to four at 1200), Lora 15/22, each paragraph prepared
   once with soft hyphens in its long words, a first-line indent (the first row is
   narrower), and a three-line drop cap on the first paragraph (an obstacle rectangle).
   Lines flow column to column with `layoutNextLineRange` and the cursor carries across
   columns. Two draggable figures sit over the columns: a round engraved-style illustration
   (an SVG disc drawn in code) and a rectangular pull quote (PxLora italic, shrink-wrapped
   with `measureLineStats`). For each row in each column the free intervals are the column
   span minus each figure's horizontal extent over that row's band (the circle's chord at
   the band's widest point, plus a gutter); a line is laid out in every interval at least
   48px wide, left to right, so text runs on both sides of the circle. Lines are justified
   (DOM, word-spacing per the shared rules); a line ending at a soft hyphen shows its hyphen
   (`materializeLineRange` adds it). When the columns are full, the last line ends with a
   "Continued on A4" jump line. A folio line reads "Set N lines in X ms" from a
   `performance.now()` pair around the layout. Dragging either figure reflows every column
   on each pointer move. Preview: the disc drifts on a slow Lissajous path across the
   columns. APIs: `prepareWithSegments`, `layoutNextLineRange`, `materializeLineRange`,
   `measureLineStats`, `walkLineRanges`, `prepareRichInline` + `materializeRichInlineLineRange`,
   soft hyphens.

2. **`messenger`: a group chat with five thousand messages.** A crew of four planning a
   sailing week (original conversation from a seeded generator over a phrase bank: 5,000
   message strings over several months, generated at mount; the preview generates 40).
   The newest 600 are prepared at mount; older ones are prepared 300 at a time as they
   load. Loading is synchronous inside the scroll handler (prepare, add heights, grow the
   scroll offset by their sum in the same frame), so there is never a load in flight
   during a resize. Each message is a rich-inline paragraph: Inter 15
   text, `@name` mentions and `#channel` tags as `never` chips with `extraWidth` padding,
   custom emoji as `{ width }` boxes (SVG icons drawn in code), and the odd bold span (Inter
   600). Bubbles shrink-wrap to `ceil(measureRichInlineStats(p, maxBubble).maxLineWidth)`,
   capped at the max width, and are painted a line at a time from
   `walkRichInlineLineRanges` + `materializeRichInlineLineRange`. Every message's height is
   computed up front from its line count, so the list is virtualised exactly: a native
   scroll container, a spacer of the summed height, only visible bubbles (± one screen)
   mounted from a pool, positioned from prefix sums. Day separators and sender names count
   in the heights. A width change recomputes every height (one stats call each) and keeps
   the message at the top of the viewport where it was. Scrolling near the top loads 300
   older messages and the view does not jump (the scroll offset grows by their summed
   height). A composer textarea autosizes from `prepare(value, font, { whiteSpace:
   'pre-wrap' })` + `layout` (one line more when it is empty or ends with `\n`, per README),
   capped at six lines; Send (and Enter) appends the message, `@name` words become chips,
   and a crew member answers after a typing indicator. A search field matches the strings of
   all 5,000 messages, shows "n of m", and jumps to each hit by its computed offset,
   flashing the bubble; jumping to a hit not yet loaded first loads every chunk up to it. Preview:
   the newest messages arrive one by one with the list following, at card size. APIs:
   `prepareRichInline`, `measureRichInlineStats`, `walkRichInlineLineRanges`,
   `materializeRichInlineLineRange`, `prepare` + `layout` with `pre-wrap`.

3. **`spring-type`: a paragraph whose words are on springs.** A short original passage (a
   rotation of four, Lora 26/38 on the full view, scaled down in cards) where every word
   is its own absolutely positioned span. Target positions come from `layoutWithLines`
   at the column width: within each line, words sit at the running sum of the
   `widths` of the segments from the line's start cursor (a line that starts or ends
   inside a segment is measured from its materialised text). Four alignments: left,
   centre, justify (slack spread over the line's spaces) and balance (the narrowest width
   that keeps the line count, binary search with `walkLineRanges`). A drag handle on the
   column's right edge sets the width (clamped to `measureNaturalWidth`, so it never
   exceeds one line); words chase their targets with per-word spring physics, so a reflow
   is a liquid ripple rather than a jump. A tracking slider changes `letterSpacing`
   (re-prepare with the option, CSS `letter-spacing` on the spans). The pointer pushes
   words aside as it passes and they spring back. "Next" swaps the passage: words leave
   with a fall and the new ones spring in from below. One rAF loop runs only while any
   word is moving and sleeps when all are at rest. Preview: the width breathes and the
   alignment cycles every few seconds. APIs: `prepareWithSegments` (`segments`, `kinds`,
   `widths`), `layoutWithLines`, `walkLineRanges`, `measureNaturalWidth`, `letterSpacing`.

4. **`calligram`: text poured into shapes.** A canvas poster. A shape (heart, teardrop,
   bottle, crescent, keyhole, a wave band: polygons resampled to the same 96 points in
   `shapes.ts`) is filled with a text written for it. For every row the shape's free
   intervals are the spans inside the polygon at both the row's top and bottom edges
   (their intersection, so glyphs never poke out); each interval at least two em wide
   takes a line from `layoutNextLineRange`, left to right, and the cursor carries on. The
   font size is fitted so the text fills the shape exactly once: binary search over
   integer sizes from 9 to 40px, each size prepared once (memoised), taking the largest
   size whose text ends before the rows do (at 9px a text that still overflows is cut at
   the last row; texts are written to fit comfortably at the sizes a 360px card reaches). Lines are justified on the canvas from the segment widths, except where a
   paragraph ends, so the shape's outline reads crisply from the text alone (no stroke).
   Drag any of the shape's eight handles (control points of a smooth deformation applied
   to the polygon) and the text reflows on every move at the current size; on release the
   size refits and the new size eases in. Shape buttons morph the outline to the next
   shape (vertex interpolation over 600ms, relayout per frame at a fixed size, refit at
   the end). Ink colour runs as a gradient down the rows; paper texture is painted once to
   an offscreen canvas. Preview: the shapes morph one into the next on a loop. APIs:
   `prepareWithSegments`, `layoutNextLineRange`, `materializeLineRange`, segment
   `widths`/`kinds` (justification).

### Batch 2

5. **`pocket-reader`: an e-reader that paginates a whole book.** A five-chapter original
   short story (about 4,000 words, chapters in their own data files) set in Lora 17/27 on a
   page. Paragraphs are rich inline (roman and italic Lora items, and small caps faked with
   Inter for the chapter's first words), so emphasis is laid out, not painted over. The
   whole book is paginated up front: page by page with `layoutNextRichInlineLineRange`, a
   first-line indent, a three-line drop cap opening each chapter (an obstacle), a balanced
   chapter title (`walkLineRanges` binary search), widow and orphan control (a paragraph
   never leaves one line alone at a page's foot or head), and each page stores its start: a
   paragraph index plus the rich-inline cursor into that paragraph's current handle. Lines
   are justified (word-spacing per the shared rules). The reading position is stored
   size-independently as paragraph index + item index + `sourceStart` of the page's first
   fragment (from `materializeRichInlineLineRange`), never as a cursor, since a type-size
   change re-prepares every paragraph. Changing the type size (A− / A+), margins or the
   theme (paper, sepia, night) repaginates the whole book at once and lands on the page
   whose range holds that position; the page count updates ("page 31 of 118"). Turn
   pages by swiping (the page follows the finger and settles with `element.animate`), by
   tapping the outer thirds, or with the arrow keys; a scrubber with chapter ticks jumps
   anywhere. Two pages side by side when the view is wide enough. Preview: pages turn on a
   timer and every few turns the type size steps, showing the repagination. APIs:
   `prepareRichInline`, `layoutNextRichInlineLineRange`, `materializeRichInlineLineRange`,
   `prepareWithSegments` + `walkLineRanges` (titles).

6. **`groove`: poems pressed into a record.** A canvas record on a deck. Each side's tracks
   are short original poems. The text spirals in as concentric rings from the rim to the
   label: ring k is one line of `layoutNextLineRange` with width = its circumference minus a
   gap at the lead-in, so inner rings take fewer words. Words are drawn along the arc,
   each rotated to the tangent at its centre, from the segment widths (an arc's x advances
   by width / radius). The pressed rings are rendered once into an offscreen canvas (again
   only on a re-press or a resize), so the spin is one rotated `drawImage` per frame; the
   stylus glow and the label are drawn over it each frame. The record spins; drag it to scratch or fling it (angular velocity
   with friction), and it returns to 33⅓. A tonearm tracks inward; the ring under the
   stylus glows, and the label at the centre shows that line large, fitted inside the
   label's circle row by row (chord widths per row, `layoutNextLineRange`, the font size
   fitted by binary search). A groove-density control (type size) and a tracking control
   (`letterSpacing`) re-press the record (re-prepare, relayout of every ring). Track
   buttons move the arm. Preview: the record turns with the arm sweeping inward. APIs:
   `prepareWithSegments`, `layoutNextLineRange`, `materializeLineRange`, segment `widths`,
   `letterSpacing`, `measureLineStats`.

7. **`word-breakout`: the paragraph is the wall.** A canvas brick-breaker. The top half
   holds a paragraph (Inter 700, its size fitted so the text fills the wall area: binary
   search with `layout`) whose words are the bricks: their rectangles come from
   `layoutWithLines` lines and the segment widths. The ball hits a word, the word breaks
   into falling letters (pooled), and the paragraph is re-prepared without it and reflows
   (words keep their index in the level's original word list, which keys the tween):
   the remaining words glide from their old rectangles to their new ones (tweened over
   250ms, collisions use the displayed rectangles), so the text closes the gap. Long words
   score more; a word in the accent colour widens the paddle for a while. Three balls, a
   level ends when the text is gone, five texts in rotation. The paddle follows a drag
   anywhere on the field (touch or mouse) or the arrow keys; tap or Space launches.
   Pause and restart buttons. Preview: an autopilot paddle plays. APIs:
   `prepareWithSegments` (`segments`, `kinds`, `widths`), `layoutWithLines`, `layout`
   (fit), `measureLineStats` (wall width).

8. **`locale-lab`: a product screen in six languages, checked by arithmetic.** A mock
   booking app (a phone frame: title bar, tab bar, a trip card with title, description and
   badges, three buttons, a settings list) in English, German, Finnish, French, Polish and
   Greek, written for the piece. Every string has a fitting policy, applied by Pretext with
   no DOM reads: buttons keep one line and shrink their font down to a floor
   (`measureNaturalWidth` per candidate size), then wrap to two lines; tabs middle-truncate
   (binary search on graphemes, from `prepareWithSegments` segments); the card title is
   balanced (`walkLineRanges`); the description clamps to three lines with an ellipsis
   (`layoutNextLineRange`, then the third line shortened until "…" fits); badges are
   `never` chips in a rich-inline row that wraps (`measureRichInlineStats`). All handles
   are prepared eagerly at mount, one pass per language: `setLocale(lang)`, then every
   string at every candidate size (button sizes 15 down to 11px); the handles live for the
   piece's life in a map keyed by language × string id × size (a few hundred, no cap),
   and `setLocale()` restores the page's locale after the passes and again on cleanup.
   Re-fitting on a width change only calls the measuring functions. Drag the
   phone's edge to change its width (260–480px) and everything re-fits live. An audit
   panel lists every string × language with its outcome at the current width (fits,
   shrunk, wrapped, truncated, clamped) as a colour grid, recomputed per width change for
   all six languages at once; tapping a cell switches the phone to that language and
   flashes that string. Preview: the width sweeps and the language cycles. APIs:
   `prepare`, `measureNaturalWidth`, `layout`, `prepareWithSegments`, `walkLineRanges`,
   `layoutNextLineRange`, `prepareRichInline` + `measureRichInlineStats`, `setLocale`.

`lead` in `package.ts` orders the showcases: broadsheet, messenger, calligram, spring-type,
pocket-reader, groove, word-breakout, locale-lab.

## Building and verification

Each piece is one folder with `showcase.ts`, `main.ts` as the readable entry and helper
files (data, layout, paint, input, ui), each ≤300 lines with a header line, built from
`packages/pretext/docs/` and `node_modules/@chenglou/pretext/` only, citing
`repo/README.md` (and `repo/CHANGELOG.md` where it relied on it) in `docs`.

Load: this session and at most two implementer subagents at a time, one piece each (another
showcases builder shares the 2-core box). Subagents never start a dev server or a browser;
they run `pnpm check:pkg pretext` and, where it helps, a mount probe in vitest. Pretext needs
a canvas, which happy-dom lacks, so a probe stubs `OffscreenCanvas` as the README's
"Outside a browser" caveat describes. This session runs the one dev server and does each
batch's verification from `docs/showcases.md`: the cards page, screenshots at 1280 and 390,
one scripted interaction per piece with touch emulation on, a reviewer pass, then a commit
and deploy of the batch. Batch 2 starts right after batch 1 deploys; Mase asked for an
unattended run, so there is no verdict between batches.

## Out of scope

An SVG-rendering showcase (the reference covers SVG lines; none of the pieces needs it).
Text in scripts the bundled fonts lack (CJK, Arabic, Thai): their rendering depends on the
reader's system fonts, so a piece built on them would look different on every device.
