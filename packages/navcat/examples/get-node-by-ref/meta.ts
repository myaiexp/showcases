// navcat example: Reading a node with getNodeByRef
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reading a node with getNodeByRef',
  summary:
    'A probe roams a courtyard and findNearestPoly gives the node ref under it. getNodeByRef returns the node behind that ref, and its tile id, polygon index, area, flags and link count are read out while the polygon is lit.',
  section: 'Advanced APIs',
  tags: ['getNodeByRef', 'findNearestPoly', 'createNavMeshPolyHelper'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
