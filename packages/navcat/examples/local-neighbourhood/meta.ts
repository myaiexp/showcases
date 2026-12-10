// navcat example: Local neighbourhood and walls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Local neighbourhood and walls',
  summary:
    'findLocalNeighbourhood collects the polygons within a small radius of a moving point, and getPolyWallSegments returns the wall edges of each. Together they are what an agent uses to know the walls around it.',
  section: 'Advanced APIs',
  tags: ['findLocalNeighbourhood', 'getPolyWallSegments', 'findNearestPoly'],
  docs: ['repo/README.md', 'repo/src/query/local-neighbourhood.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
