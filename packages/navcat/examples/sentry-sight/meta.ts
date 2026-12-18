// navcat example: Sentries with line of sight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sentries with line of sight',
  summary:
    'Three sentries sweep vision cones built from forty navmesh raycasts each, so walls and pillars cut their sight; a cone turns red when a clear raycast reaches the wandering intruder.',
  section: 'Highlights',
  tags: ['raycast', 'RaycastResult.t', 'findNearestPoly', 'findRandomPoint', 'crowd.requestMoveTarget'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts', 'repo/src/query/nav-mesh-api.ts', 'repo/blocks/agents/crowd.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
