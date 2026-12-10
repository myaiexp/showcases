// navcat example: Clamping to one polygon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clamping to one polygon',
  summary:
    'One chosen polygon and a probe floating above the courtyard. getClosestPointOnPoly returns the nearest point on that polygon, and isOverPoly tells whether the probe is above it or the point had to be clamped to its edge.',
  section: 'Advanced APIs',
  tags: ['getClosestPointOnPoly', 'isOverPoly', 'createGetClosestPointOnPolyResult', 'findNearestPoly'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
