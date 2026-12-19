// FIGfont text for the marquee, built in code: a bulb font (one 'o' per bulb) and a plain small font
//
// The bulb font takes its letters from the bitmaps in bitmaps.ts. `pitch` is how many columns one
// bitmap column takes, so pitch 2 spaces the bulbs apart ('o o o') and pitch 1 packs them. Both
// fonts use full layout (no kerning), so a letter's cells stay exactly where its bitmap puts them.
import { REQUIRED, ROWS, bitmapFor } from './bitmaps.ts';

/** The bulb glyph: a plain lowercase o: the default font's round glyphs past ASCII are its own artwork. */
const BULB = 'o';

/** `$` is the hardblank, `@` the endmark: neither may appear as a glyph character. */
function header(rows: number, maxLen: number, name: string): string {
  return `flf2a$ ${rows} ${rows} ${maxLen} -1 2 0 0 0\n${name}\nbuilt in code, no file\n`;
}

function body(glyphs: string[][]): string {
  return glyphs.map((lines) => lines.map((line, i) => line + (i === lines.length - 1 ? '@@' : '@')).join('\n')).join('\n');
}

/** One FIGcharacter of the bulb font: each bitmap column becomes `pitch` columns, then one blank column group. */
export function bulbGlyph(code: number, pitch: number): string[] {
  const bits = bitmapFor(code);
  if (code === 32) return bits.map(() => '$'.repeat(2 * pitch));
  return bits.map((row) => [...row].map((c) => (c === 'o' ? BULB : ' ') + ' '.repeat(pitch - 1)).join('') + ' '.repeat(pitch));
}

/** The bulb font as `.flf` text. */
export function bulbFont(pitch: 1 | 2): string {
  const glyphs = REQUIRED.map((code) => bulbGlyph(code, pitch));
  const maxLen = Math.max(...glyphs.map((g) => g[0]!.length)) + 2;
  return header(ROWS, maxLen, `marquee bulbs, pitch ${pitch}`) + body(glyphs) + '\n';
}

/** What a code point looks like in the plain font: the character, with `@` and `$` swapped for lookalikes. */
export function plainChar(code: number): string {
  const ch = String.fromCharCode(code);
  if (ch === '@') return '*';
  if (ch === '$') return 'S';
  if (code > 126) return ({ 196: 'A', 214: 'O', 220: 'U', 228: 'a', 246: 'o', 252: 'u', 223: 'B' } as Record<number, string>)[code] ?? '?';
  return ch;
}

/** The one-row small font: every letter is followed by a blank column, so lines read as spaced capitals. */
export function plainFont(): string {
  const glyphs = REQUIRED.map((code) => [code === 32 ? '$$$' : `${plainChar(code)} `]);
  return header(1, 5, 'marquee small') + body(glyphs) + '\n';
}

/** Columns a string takes in a bulb font (full layout: the glyph widths added up). */
export function bulbCols(text: string, pitch: 1 | 2): number {
  let cols = 0;
  for (const ch of text) cols += bulbGlyph(REQUIRED.includes(ch.codePointAt(0)!) ? ch.codePointAt(0)! : 63, pitch)[0]!.length;
  return cols;
}

/** Columns a string takes in the small font. */
export function plainCols(text: string): number {
  let cols = 0;
  for (const ch of text) cols += ch === ' ' ? 3 : 2;
  return cols;
}
