// giro3d example: GeoJSON trail
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GeoJSON trail',
  summary: 'GeoJSON written in longitude and latitude is read with OpenLayers, reprojected by a StaticFeatureSource and draped on the valley.',
  section: 'Vector Features',
  tags: ['StaticFeatureSource', 'EPSG:4326', 'DrapedFeatureCollection', 'GeoJSON'],
  docs: ['repo/src/sources/StaticFeatureSource.ts', 'repo/src/entities/DrapedFeatureCollection.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
