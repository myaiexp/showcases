// giro3d example: Elevation colour map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Elevation colour map',
  summary: 'A ColorMap in Elevation mode paints the terrain from low to high ground; its min and max are movable.',
  section: 'Elevation and Terrain',
  tags: ['ColorMap', 'ColorMapMode.Elevation', 'ElevationLayer'],
  docs: ['repo/src/core/ColorMap.ts', 'repo/src/core/ColorMapMode.ts', 'repo/src/core/layer/ElevationLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
