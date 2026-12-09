// opentype-js example: charToGlyph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'charToGlyph',
  summary:
    'Font.charToGlyph for each character of a string: a covered character gets its glyph, a missing one gets the .notdef glyph at index 0.',
  section: 'Font',
  tags: ['Font.charToGlyph', 'Font.hasChar', '.notdef'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
