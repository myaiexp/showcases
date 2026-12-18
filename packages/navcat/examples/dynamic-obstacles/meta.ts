// navcat example: Crates that move the navmesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crates that move the navmesh',
  summary:
    'A tiled navmesh under sliding crates: four times a second every tile a crate touches is rebuilt with the crate rasterized as a solid box (rasterizeBox) and swapped in with addTile, while a crowd re-plans through the changing floor.',
  section: 'Highlights',
  tags: ['createNavMesh', 'buildTile', 'addTile', 'removeTile', 'rasterizeBox', 'createNavMeshTileHelper', 'crowd.update'],
  docs: [
    'repo/README.md',
    'repo/blocks/generators/generate-tiled-nav-mesh.ts',
    'repo/src/generate/heightfield.ts',
    'repo/src/query/nav-mesh-api.ts',
    'repo/blocks/agents/crowd.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
