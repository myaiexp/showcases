// giro3d example: Discarding no-data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Discarding no-data',
  summary: 'A hole of NaN heights in the elevation source is cut out of the map when discardNoData is on.',
  section: 'Elevation and Terrain',
  tags: ['Map.discardNoData', 'ImageSource'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/core/layer/ElevationLayer.ts', 'repo/src/sources/ImageSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
