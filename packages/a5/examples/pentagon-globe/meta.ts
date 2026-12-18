// a5 example: Pentagon Globe
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pentagon Globe',
  summary:
    'All 960 resolution-3 cells, children of the world cell, on a turning globe. A bright head runs through them in ID order, tracing the space-filling curve from face to face.',
  section: 'Highlights',
  tags: ['cellToChildren', 'cellToBoundary', 'cellToLonLat', 'getNumCells', 'world cell'],
  docs: [
    'repo/docs/quickstart/javascript.md',
    'repo/docs/api-reference/hierarchy.md',
    'repo/docs/api-reference/indexing.md',
    'repo/docs/technical/index-encoding.md',
    'repo/docs/api-reference/cell-info.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
