// navcat example: Tile size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tile size',
  summary:
    'The tileSizeVoxels option of generateTiledNavMesh, as a slider: the courtyard is regenerated with bigger or smaller tiles, and the readout counts the tiles, polygons and build time.',
  section: 'Generation Presets',
  tags: ['generateTiledNavMesh', 'tileSizeVoxels', 'tileSizeWorld', 'borderSize', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-tiled-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
