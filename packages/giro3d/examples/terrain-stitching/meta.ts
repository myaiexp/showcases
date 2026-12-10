// giro3d example: Terrain stitching
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terrain stitching',
  summary: 'TerrainOptions.stitching welds seams between neighbouring tiles of different detail, switched on and off over a coarse grid.',
  section: 'Elevation and Terrain',
  tags: ['TerrainOptions.stitching', 'subdivisionThreshold'],
  docs: ['repo/src/core/TerrainOptions.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
