// navcat example: What a navmesh is
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'What a navmesh is',
  summary:
    'The README’s first picture, built live: the level’s triangles, then the convex walkable polygons generated over them, the graph of nodes and links pathfinding searches, and the portals between neighbours.',
  section: 'Getting Started',
  tags: ['NavMesh', 'navMesh.nodes', 'navMesh.links', 'createNavMeshHelper', 'createNavMeshLinksHelper', 'createNavMeshPortalsHelper'],
  docs: ['repo/README.md', 'repo/docs/1-whats-a-navmesh.png', 'repo/src/query/nav-mesh.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
