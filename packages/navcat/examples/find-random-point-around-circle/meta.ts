// navcat example: Random points around a circle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Random points around a circle',
  summary:
    'findRandomPointAroundCircle scatters samples around a moving centre. The search spreads through connected polygons, so points never appear across a wall, though a polygon straddling the circle can poke out a little.',
  section: 'Querying',
  tags: ['findRandomPointAroundCircle', 'findNearestPoly'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
