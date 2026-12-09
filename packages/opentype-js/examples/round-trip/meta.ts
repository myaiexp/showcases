// opentype-js example: Round trip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Round trip',
  summary:
    'A crafted font written with toArrayBuffer and parsed straight back: glyph count, glyph names and outlines compared before and after, with both set side by side.',
  section: 'Saving',
  tags: ['Font.toArrayBuffer', 'opentype.parse', 'Glyph.path'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/opentype.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
