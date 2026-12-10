// giro3d example: Sampling elevation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sampling elevation',
  summary: 'Map.getElevation returns the ground height under a coordinate; a ball rolls over the valley and sits on the sampled ground.',
  section: 'Elevation and Terrain',
  tags: ['Map.getElevation', 'Coordinates', 'GetElevationResult'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/GetElevationOptions.ts', 'repo/src/core/GetElevationResult.ts', 'repo/src/core/ElevationSample.ts', 'repo/src/core/geographic/Coordinates.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
