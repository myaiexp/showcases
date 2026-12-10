// navcat example: Distance map over polygons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Distance map over polygons',
  summary:
    'Dijkstra over navMesh.nodes and navMesh.links from one source polygon, then every polygon painted with createNavMeshPolyHelper in a colour from its graph distance. In a maze, near and far follow the corridors.',
  section: 'Custom Pathfinding',
  tags: ['navMesh.nodes', 'navMesh.links', 'createNavMeshPolyHelper', 'findNearestPoly'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
