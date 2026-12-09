// opentype-js example: Low memory mode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Low memory mode',
  summary:
    'Noto Emoji parsed with { lowMemory: true } against the default: parse time, and how many glyph outlines each font has built as text is typed.',
  section: 'Loading',
  tags: ['opentype.parse', 'lowMemory', 'GlyphSet'],
  docs: ['repo/README.md', 'repo/src/opentype.mjs', 'repo/src/glyphset.mjs', 'repo/src/tables/glyf.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
