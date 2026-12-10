// crashcat example: Broadphase: Intersect Point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Broadphase: Intersect Point',
  summary:
    "A point moves among tilted planks; broadphase.intersectPoint finds every body whose bounding box contains it (yellow), while collidePoint confirms which ones really contain it (green).",
  section: 'Queries',
  tags: ['broadphase.intersectPoint', 'BodyVisitor', 'collidePoint', 'createAnyCollidePointCollector'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/broadphase/broadphase.ts', 'repo/src/query.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
