// navcat example: Node paths polygon by polygon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Node paths polygon by polygon',
  summary:
    'The two steps inside findPath, done by hand: findNearestPoly snaps each pin to a polygon, findNodePath returns the polygons between them, and each one is lit with createNavMeshPolyHelper.',
  section: 'Querying',
  tags: ['findNearestPoly', 'findNodePath', 'createNavMeshPolyHelper'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts', 'repo/src/query/nav-mesh-api.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
