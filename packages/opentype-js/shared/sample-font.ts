// Sample data: a small crafted pixel font, so the saving examples have a Font to save
import * as opentype from 'opentype.js';
import { BITMAPS } from './pixel-bitmaps.ts';

/** Every character the sample font has, space first. */
export const SAMPLE_CHARS = ` ${Object.keys(BITMAPS).join('')}`;

/** The sample font's glyphs (notdef first, indexes in order), for an example to wrap in its own Font. */
export function makeSampleGlyphs(): opentype.Glyph[] {
  const cell = 100;
  const glyphs: opentype.Glyph[] = [
    new opentype.Glyph({ name: '.notdef', advanceWidth: 700, path: new opentype.Path(), index: 0 }),
  ];
  for (const ch of SAMPLE_CHARS) {
    const path = new opentype.Path();
    (BITMAPS[ch] ?? '').split('/').forEach((row, r) => {
      [...row].forEach((on, c) => {
        if (on !== '#') return;
        const x = c * cell;
        const y = (6 - r) * cell;
        path.moveTo(x, y);
        path.lineTo(x, y + cell);
        path.lineTo(x + cell, y + cell);
        path.lineTo(x + cell, y);
        path.close();
      });
    });
    glyphs.push(
      new opentype.Glyph({
        name: ch === ' ' ? 'space' : ch,
        unicode: ch.charCodeAt(0),
        advanceWidth: 700,
        path,
        index: glyphs.length,
      }),
    );
  }
  return glyphs;
}

/** A crafted font of square-pixel glyphs; `over` overrides any Font option (names, metrics). */
export function makeSampleFont(over: Partial<opentype.FontOptions> = {}): opentype.Font {
  const glyphs = makeSampleGlyphs();
  const font = new opentype.Font({
    familyName: 'PixelSample',
    styleName: 'Regular',
    unitsPerEm: 1000,
    ascender: 800,
    descender: -200,
    glyphs,
    ...over,
  });
  // A crafted Font has no kerningPairs, and getPath (kerning on by default) reads them.
  font.kerningPairs = {};
  return font;
}
