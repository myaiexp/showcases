// billboard-js example: Market Treemap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Market Treemap',
  summary:
    'Twelve market sectors as squarified treemap tiles sized by value. The label formatter gets each tile’s pixel size, so big tiles show name, value and share while small ones show only the name; reloading new values re-tiles the map.',
  section: 'Highlights',
  tags: ['treemap', 'data.labels', 'treemap.tile', 'treemap.label.format', 'treemap.label.threshold', 'load'],
  docs: ['repo/src/config/Options/shape/treemap.ts', 'repo/src/config/Options/data/data.ts', 'repo/src/Chart/api/load.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
