// navcat example: BV tree helper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "BV tree helper",
  summary:
    "Each tile keeps a bounding-volume tree that speeds up the polygon queries. createNavMeshBvTreeHelper draws the boxes of every tile; createNavMeshTileBvTreeHelper draws one tile's. The slider picks which.",
  section: 'Debug Utilities',
  tags: ['createNavMeshBvTreeHelper', 'createNavMeshTileBvTreeHelper', 'bvTree'],
  docs: ['repo/README.md', 'repo/src/debug.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
