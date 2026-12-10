// giro3d example: Terrain profile
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terrain profile',
  summary: 'Map.getElevationFast samples the height along a line across the valley; a Shape drapes the line over the relief and a chart plots the profile.',
  section: 'Analysis',
  tags: ['Map.getElevationFast', 'ElevationSample', 'Shape', 'showVerticalLines'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/ElevationSample.ts', 'repo/src/core/ElevationProvider.ts', 'repo/src/entities/Shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
