// giro3d example: Reprojecting an extent
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reprojecting an extent',
  summary: 'Extent.as converts bounds given in degrees into metres of the instance CRS, and the map is built on the result.',
  section: 'Getting Started',
  tags: ['Extent.as', 'CoordinateSystem.epsg4326', 'CoordinateSystem.epsg3857'],
  docs: ['repo/src/core/geographic/Extent.ts', 'repo/src/core/geographic/CoordinateSystem.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
