// navcat example: Straight versus smooth paths
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Straight versus smooth paths',
  summary:
    'findPath returns corner points; findSmoothPath walks the same route in fixed steps along the surface. Both are drawn for one pair of pins, and sliders change stepSize, slop and maxPoints.',
  section: 'Querying',
  tags: ['findPath', 'findSmoothPath', 'FindSmoothPathOptions'],
  docs: ['repo/README.md', 'repo/src/query/find-smooth-path.ts', 'repo/src/query/find-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
