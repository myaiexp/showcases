// navcat example: Navmesh poly helper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Navmesh poly helper',
  summary:
    'createNavMeshPolyHelper draws one polygon of a navmesh in a colour of your choice, given its node reference. Here findNearestPoly finds the polygon under the pointer, and its node\'s links name the neighbours, lit in orange.',
  section: 'Debug Utilities',
  tags: ['createNavMeshPolyHelper', 'findNearestPoly', 'getNodeByRef', 'NavMeshLink'],
  docs: ['repo/README.md', 'repo/src/debug.ts', 'repo/src/query/nav-mesh-api.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
