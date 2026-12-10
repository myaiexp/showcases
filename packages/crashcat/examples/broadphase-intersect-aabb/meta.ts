// crashcat example: Broadphase: Intersect AABB
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Broadphase: Intersect AABB',
  summary:
    "A query box sweeps across tilted planks; broadphase.intersectAABB visits every body whose bounding box overlaps it, which is looser than the plank itself, so planks light up before the box touches them.",
  section: 'Queries',
  tags: ['broadphase.intersectAABB', 'BodyVisitor', 'rigidBody.aabb', 'filter.create'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/broadphase/broadphase.ts', 'repo/src/broadphase/body-visitor.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
