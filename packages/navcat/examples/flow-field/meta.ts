// navcat example: Flow field over the navmesh graph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flow field over the navmesh graph',
  summary:
    'navMesh.nodes and navMesh.links are an ordinary graph. One Dijkstra from the goal polygon gives every polygon a next step; an arrow on each shows it and yellow dots flow downhill along them.',
  section: 'Custom Pathfinding',
  tags: ['navMesh.nodes', 'navMesh.links', 'findNearestPoly', 'NodeType'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh.ts', 'repo/src/query/node.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
