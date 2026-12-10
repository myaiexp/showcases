// giro3d example: Ground probe
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ground probe',
  summary: 'A marker follows the pointer over the valley and Map.getElevation reads the terrain height under it.',
  section: 'Analysis',
  tags: ['Map.getElevation', 'Coordinates', 'GetElevationResult', 'pickObjectsAt', 'MapPickResult'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/GetElevationResult.ts', 'repo/src/core/picking/PickTilesAt.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
