// giro3d example: Elevation profile
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Elevation profile',
  summary: 'A line across the valley is sampled with Map.getElevation, drawn on the terrain and charted as a height profile.',
  section: 'Elevation and Terrain',
  tags: ['Map.getElevation', 'ElevationSample.resolution'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/ElevationSample.ts', 'repo/src/core/GetElevationResult.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
