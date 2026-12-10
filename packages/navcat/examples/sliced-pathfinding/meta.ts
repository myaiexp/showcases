// navcat example: Sliced pathfinding
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sliced pathfinding',
  summary:
    'A node-path search split across ticks: initSlicedFindNodePath starts it, updateSlicedFindNodePath runs a few iterations at a time while the search nodes grow through a maze, and finalizeSlicedFindNodePath returns the path.',
  section: 'Querying',
  tags: ['createSlicedNodePathQuery', 'initSlicedFindNodePath', 'updateSlicedFindNodePath', 'finalizeSlicedFindNodePath'],
  docs: ['repo/src/query/nav-mesh-search.ts', 'repo/three/debug.ts', 'repo/README.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
