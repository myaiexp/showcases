// opentype-js example: Parse a font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Parse a font',
  summary:
    'The README’s first step: font bytes go through opentype.parse into a Font, and its family name, glyph count, unitsPerEm, ascender and descender sit beside text drawn in it.',
  section: 'Loading',
  tags: ['opentype.parse', 'Font.getEnglishName', 'unitsPerEm', 'ascender', 'descender'],
  docs: ['repo/README.md', 'repo/src/opentype.mjs', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
