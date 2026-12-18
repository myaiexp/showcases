// navcat example: Hikers in the hills
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hikers in the hills',
  summary:
    'Rolling terrain voxelized with a 35° walkable slope limit, so the steep ridges stay unwalkable clay; a crowd of hikers wanders between random points and their trails bend round the ridges.',
  section: 'Highlights',
  tags: ['generateSoloNavMesh', 'walkableSlopeAngleDegrees', 'findRandomPoint', 'crowd.addAgent', 'crowd.update'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts', 'repo/blocks/agents/crowd.ts', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
