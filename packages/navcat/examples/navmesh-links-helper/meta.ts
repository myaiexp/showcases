// navcat example: Navmesh links helper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Navmesh links helper",
  summary:
    "createNavMeshLinksHelper draws every link of the navmesh graph: a line from each polygon to the neighbours it connects to, including across tile borders. It blinks over the plain navmesh.",
  section: 'Debug Utilities',
  tags: ['createNavMeshLinksHelper', 'NavMeshLink', 'generateTiledNavMesh'],
  docs: ['repo/README.md', 'repo/src/debug.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
