// navcat example: Shortest paths to many targets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shortest paths to many targets',
  summary:
    'A single Dijkstra over navMesh.nodes and navMesh.links from the source polygon gives the shortest route to every other polygon. Five targets read their paths back through the parent links and each is drawn in its own colour.',
  section: 'Custom Pathfinding',
  tags: ['navMesh.nodes', 'navMesh.links', 'findNearestPoly', 'findRandomPoint'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
