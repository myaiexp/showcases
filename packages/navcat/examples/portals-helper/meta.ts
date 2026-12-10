// navcat example: Portals helper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Portals helper",
  summary:
    "Where one tile's polygon edge meets the next tile, navcat marks a portal. createNavMeshPortalsHelper draws them all; createNavMeshTilePortalsHelper draws one tile's. The slider picks which.",
  section: 'Debug Utilities',
  tags: ['createNavMeshPortalsHelper', 'createNavMeshTilePortalsHelper', 'portals'],
  docs: ['repo/README.md', 'repo/src/debug.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
