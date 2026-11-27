// raylib example: Bitmap font from code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bitmap font from code',
  summary: 'A 5x7 pixel font defined as C arrays, packed into an Image with magenta key-colour separators and turned into a Font by LoadFontFromImage, then shown at several scales, as a rainbow marquee you can retype, and glyph by glyph in its atlas.',
  section: 'Text',
  tags: ['LoadFontFromImage', 'DrawTextEx', 'MeasureTextEx', 'GetGlyphAtlasRec', 'GetCharPressed', 'SetTextureFilter'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
