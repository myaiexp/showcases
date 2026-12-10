// giro3d example: Elevation min and max
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Elevation min and max',
  summary: 'The layer\'s minmax, Map.getElevationMinMax and the range of the tiles currently on screen, read live as the camera moves.',
  section: 'Elevation and Terrain',
  tags: ['ElevationLayer.minmax', 'Map.getElevationMinMax', 'Map.getElevationMinMaxForVisibleTiles'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/layer/ElevationLayer.ts', 'repo/src/core/ElevationRange.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
