// crashcat example: Query Filter: Broadphase Layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Query Filter: Broadphase Layers',
  summary:
    "Rays fan out over static pillars and bouncing balls; disabling the moving or the not-moving broadphase layer on the query filter skips that whole tree, so the rays ignore the balls or the pillars.",
  section: 'Queries',
  tags: ['filter.disableBroadphaseLayer', 'filter.enableBroadphaseLayer', 'filter.create', 'addBroadphaseLayer'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/filter.ts', 'repo/src/layers.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
