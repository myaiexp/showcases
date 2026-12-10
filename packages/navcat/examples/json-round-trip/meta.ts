// navcat example: JSON round trip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'JSON round trip',
  summary:
    'A navmesh is plain JSON-serializable data: JSON.stringify gives a string (its size is in the readout) and JSON.parse a working copy. findPath on the copy gives the same route as on the original; the full view can save the JSON to a file.',
  section: 'External and Saved NavMeshes',
  tags: ['JSON.stringify', 'JSON.parse', 'NavMesh', 'findPath', 'generateSoloNavMesh'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh.ts', 'repo/src/query/find-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
