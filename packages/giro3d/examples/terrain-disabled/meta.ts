// giro3d example: Terrain switched off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terrain switched off',
  summary: 'With terrain.enabled false the map stays flat but the elevation layer still drives hillshade shading.',
  section: 'Elevation and Terrain',
  tags: ['TerrainOptions.enabled', 'Map.terrain'],
  docs: ['repo/src/core/TerrainOptions.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
