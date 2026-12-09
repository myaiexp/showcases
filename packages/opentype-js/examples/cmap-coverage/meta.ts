// opentype-js example: Cmap coverage
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cmap coverage',
  summary:
    'cmap.glyphIndexMap grouped into Unicode blocks as a coverage map: how much of Basic Latin, Greek, Arabic, emoji and more each font maps.',
  section: 'Font Tables',
  tags: ['Font.tables.cmap', 'glyphIndexMap'],
  docs: ['repo/README.md', 'repo/src/tables/cmap.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
