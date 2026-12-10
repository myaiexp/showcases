// giro3d example: Globe countries
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Globe countries',
  summary: 'Country polygons from GeoJSON features are drawn into the Globe\'s tiles by a VectorSource with an OpenLayers style function.',
  section: 'Globe',
  tags: ['VectorSource', 'ColorLayer', 'ol/style', 'EPSG:4326'],
  docs: ['repo/src/sources/VectorSource.ts', 'repo/src/entities/Globe.ts', 'repo/src/core/layer/ColorLayer.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
