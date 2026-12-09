// opentype-js example: Line metrics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Line metrics',
  summary:
    'hhea ascender, descender and lineGap and the OS/2 typo metrics turned into the line spacing of a paragraph; a slider switches between them.',
  section: 'Font Tables',
  tags: ['Font.tables.hhea', 'Font.tables.os2', 'lineGap', 'sTypoAscender'],
  docs: ['repo/README.md', 'repo/src/tables/hhea.mjs', 'repo/src/tables/os2.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
