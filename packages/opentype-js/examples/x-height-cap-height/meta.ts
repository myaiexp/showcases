// opentype-js example: x-height and cap-height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'x-height and cap-height',
  summary:
    'os2.sxHeight and sCapHeight as guide lines across several fonts, scaled to one size so the proportions compare.',
  section: 'Font Tables',
  tags: ['Font.tables.os2', 'sxHeight', 'sCapHeight'],
  docs: ['repo/README.md', 'repo/src/tables/os2.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
