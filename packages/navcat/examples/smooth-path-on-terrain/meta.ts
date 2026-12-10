// navcat example: Smooth paths over terrain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Smooth paths over terrain',
  summary:
    'A navmesh generated from rolling hills. findSmoothPath places points a step apart with moveAlongSurface, so the route follows the detail-mesh height up and over each rise; the straight path is drawn for contrast.',
  section: 'Querying',
  tags: ['findSmoothPath', 'findPath', 'findRandomPoint'],
  docs: ['repo/README.md', 'repo/src/query/find-smooth-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
