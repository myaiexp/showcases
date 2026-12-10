// giro3d example: Vector source from GeoJSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vector source from GeoJSON',
  summary: 'An in-memory GeoJSON object in longitude and latitude is reprojected to the map CRS through dataProjection.',
  section: 'Image Sources',
  tags: ['VectorSource', 'dataProjection', 'GeoJSON'],
  docs: ['repo/src/sources/VectorSource.ts', 'repo/src/core/geographic/CoordinateSystem.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
