// opentype-js example: A font from a formula
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A font from a formula',
  summary:
    'Roboto Black’s outlines are pushed through a slant-and-wave formula into 96 new glyphs, written out with toArrayBuffer and loaded as a FontFace, so ordinary editable HTML text is set in a font made a moment ago.',
  section: 'Highlights',
  tags: ['Font', 'Glyph', 'Path', 'Font.toArrayBuffer', 'Glyph.path', 'FontFace'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
