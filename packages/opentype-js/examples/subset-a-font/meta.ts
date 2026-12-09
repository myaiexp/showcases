// opentype-js example: Subset a font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Subset a font',
  summary:
    'Only the glyphs a phrase needs are copied from Roboto Black into a new Font, saved, and weighed against the original file; the result is then used as a web font.',
  section: 'Saving',
  tags: ['new Font', 'Font.toArrayBuffer', 'FontFace', 'subsetting'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
