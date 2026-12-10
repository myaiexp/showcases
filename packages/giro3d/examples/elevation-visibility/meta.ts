// giro3d example: Hiding the elevation layer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hiding the elevation layer',
  summary: 'Switching an ElevationLayer off flattens the map and drops its min and max.',
  section: 'Elevation and Terrain',
  tags: ['Layer.visible', 'ElevationLayer', 'Map.getElevationMinMax'],
  docs: ['repo/src/core/layer/ElevationLayer.ts', 'repo/src/core/layer/Layer.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
