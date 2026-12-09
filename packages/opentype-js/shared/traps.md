# opentype.js traps (opentype.js 2.0.0)

Read before building an example; add every new trap you hit, newest last in its section.

## Purity

- The docs are `docs/repo/README.md` plus the library source in `docs/repo/src/` (JSDoc on
  every method; the README names features, like hinting, tables and substitution, that only
  the source documents). The repo's `docs/` folder (opentype.js.org: glyph and font
  inspectors, `docs/examples/`) is the official demo gallery: not vendored, never open it.
- `docs/repo/test/fonts/` holds only the fonts and their LICENSE. The repo's `test/*.spec.mjs`
  are not vendored and stay out too.

## Loading

- There is no default export in the ESM build, whatever the README's
  `import opentype from 'opentype.js'` says: write `import * as opentype from 'opentype.js'`
  (or named imports).
- `load()` and `loadSync()` only log a deprecation error in 2.0, and `Font.download()` does
  the same. Load with `opentype.parse(await fontFile('…'))` (shared/fonts.ts); save with
  `font.toArrayBuffer()` and a Blob, from a full-view `stage.button` only.
- No WOFF2. The README's wawoff2 route loads a script from a CDN, so it stays out.
- The package ships no types: `shared/opentype.d.ts` declares them from the README and src.
  If you use something it lacks, add it there (from the source), never `as any`.

## Crafting

- `new opentype.Font({ glyphs })` never sets `glyph.index` (src/glyphset.mjs): every crafted
  glyph keeps index 0 unless its options pass `index`. Kerning pairs, COLR layers and
  substitutions are keyed by index, so pass `index: <position in the glyphs array>` for every
  crafted glyph. A font parsed back from `toArrayBuffer()` has the right indexes.
- A crafted Font has no `kerningPairs` (undefined), and `getPath`/`getAdvanceWidth` read it
  while kerning is on (the default): set `font.kerningPairs = {}` right after crafting, or
  every call throws `Cannot read properties of undefined`.
- The default `names.*` fields are a single space, and a font parsed back from
  `toArrayBuffer()` has only `names.windows`.
- `post` v3 fonts (Roboto, Fira Sans, Abril, Source Sans) have no glyph names for
  `nameToGlyph`/`glyphIndexToName`; Changa, Scheherazade, Jomhuria and Vibur do. In
  Glyph.getPath the `Z` command is dropped unless the path is stroked: read `glyph.path.commands`
  for closes.
- `layers.add(glyphIndex, { glyphID, paletteIndex })`, the README's second form, throws in 2.0.0
  (`layer.glyph.index` is read unconditionally): pass `{ glyph: font.glyphs.get(id), paletteIndex }`.
- `layers.get` and `Glyph.getLayers` return `[]` while the font has no CPAL table, and `layers.add`
  then overwrites the glyph's layers each call: `palettes.add([...])` first. `palettes.add` returns
  nothing, so the new palette's index is `getAll().length - 1`.
- A crafted font has no `glyphNames`: `nameToGlyphIndex` throws. Keep your own name to id map.

## Drawing

- A Path's default fill is `'black'`, invisible on the dark pane. The `fill` render option
  reaches only per-glyph paths (`Glyph.getPath`, `Font.getPaths`): the one Path that
  `Font.getPath` returns, and so `Font.draw`, stays black whatever `fill` says. Set `path.fill`
  on the result (`const p = font.getPath(…); p.fill = INK; p.draw(ctx)`).
- `drawPoints` and `drawMetrics` draw in hard-coded black, blue, red and green: give those
  examples `createStage(el, ctx, { paper: true })` and draw text with `PAPER_INK`.
- Glyph space is y-up, `getPath` output is y-down canvas pixels. `glyph.path.commands` are raw
  font units (y-up, unscaled); `glyph.getPath(x, y, size)` flips and scales them.
- `Path.toPathData()` defaults to `flipY: true`, which mirrors a `getPath` result upside down
  about its own bounding box. Pass `{ flipY: false }` for anything already in pixel space;
  the default suits raw `glyph.path` (font units).
- `toSVG`/`toDOMElement` cannot write COLR layers or SVG glyphs (they warn and write the
  fallback outline). Draw those on the canvas.

## Glyph

- TrueType glyphs parse lazily: `isComposite`, `components` and `points` are filled only after
  `glyph.path` (or `getPath`) was touched once. Glyph names are undefined in `post` v3 fonts.
- `Glyph.fromSVG` exists only on an instance (it fills that glyph's path); there is no static form.

## Render options

- `Font.prototype.defaultRenderOptions` is one object shared by every Font on the page,
  `features` array included. Never assign into it; replace a font's own copy
  (`font.defaultRenderOptions = { ...font.defaultRenderOptions, kerning: false }`).
- `features` honours only the Latin defaults `liga` and `rlig` (`Font.updateFeatures`), and
  a `features` object turns every tag it does not list off: `{ liga: true }` drops `rlig`.
  Tags like `dlig`, `smcp` or `ss01` have no effect there; reach them through
  `font.substitution` (Substitution section) and draw the substituted glyphs yourself.
- `stringToGlyphs(text, options)` throws when `options` has no `features`
  (`updateFeatures(undefined)`): pass `{ features: { liga: true, rlig: true } }` or no options.
- `script` and `language` render options only choose which kerning table is read: Arabic joining
  (init/medi/fina/rlig) comes from the text itself and cannot be switched off, so
  `script: 'latn'` and `'arab'` give identical outlines.
- `hinting: true` snaps outlines to the pixel grid but leaves advance widths unchanged
  (needs a font with `fpgm`/`prep`, i.e. Roboto Black, Changa, Scheherazade).
- `letterSpacing` (ems) and `tracking` (1/1000 em) are render options the README omits
  (`Font.forEachGlyph`).

## Variation

- `variation.getTransform(glyph, coords)` with an HVAR table writes the varied advanceWidth
  and leftSideBearing onto the original glyph too. Read the advance from the returned glyph
  right after the call that set it.
- `font.variation` exists only for variable fonts (`Changa Variable`, `Zycon`): it is
  undefined elsewhere.
- `process.getNormalizedCoords({ wght })` returns an array of numbers (one per axis, fvar order),
  not the object the README says: read `[0]`.
- `getAdvanceWidth` and `getPath`'s layout use each glyph's `advanceWidth` as it is when read, and
  only `getPath` (via getTransform and HVAR) writes the varied advance onto the glyphs: call
  `font.getPath(text, 0, 0, size, { variation })` before measuring with `getAdvanceWidth`.
- Zycon's axis tags are four characters with trailing spaces (`'T1  '`); `getTransform` and
  `variation.set` accept the trimmed `'T1'` too.

## Fonts (shared/fonts.ts)

| Name | Outlines | What it has |
|---|---|---|
| Roboto Black | TrueType, 2048 upm | hinting (fpgm, prep, cvt), GPOS kern, smcp, ss01–ss07, frac, onum |
| Fira Sans / Fira Sans WOFF | CFF, 1000 | the same font as OTF and WOFF; liga (fi, fl), kern, many GSUB features |
| Source Sans Pro | CFF | kern, mark, smcp, ss01–ss05, frac, size |
| Abril Fatface | CFF | display serif, kern, calt, dlig |
| Changa | TrueType | Arabic + Latin, init/medi/fina, curs, mark |
| Changa Variable | TrueType | wght 200–800, 7 named instances, gvar, HVAR, avar, STAT |
| Scheherazade | TrueType | Arabic, init/medi/fina/rlig, mark, curs, cv* alternates |
| Jomhuria | TrueType, 3000 upm | Arabic display, Latin too |
| Vibur | WOFF, TrueType | neon script, liga, kern |
| Noto Emoji | TrueType | 1,469 monochrome emoji outlines (Noto Emoji Light) |
| Zycon | TrueType | 19 icons at emoji code points (☀ U+2600, 🕛 …), axes T1–T4 (toggles, 0–1) and M1–M2 (motion, −1–1), no named instances |
| SVG Glyphs Test | CFF + SVG | 🖐 U+1F590 with skin-tone variants (ZWJ ligatures), SVG table |
| SVG Gradient Test | CFF + SVG | 👥 👫 💫 🙏 as SVG glyphs with gradients |
| Ligature Test | TrueType | small test font, ccmp |
| CMAP 14 Test | CFF | cmap format 14 variation selectors (U+82A6 with VS17/VS18) |
| Single Line Test | CFF, PaintType 2 | single-stroke glyphs for 0 and 1, stroked not filled |
