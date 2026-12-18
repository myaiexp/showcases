// giro3d example: Blue planet
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Blue planet',
  summary: 'A Globe in ECEF wrapped in a Natural Earth picture, with an Atmosphere whose sky glow follows a sun circling the earth; GlobeControls in the full view.',
  section: 'Highlights',
  tags: ['Globe', 'Atmosphere', 'setSunPosition', 'GlobeControls', 'CoordinateSystem.epsg4978', 'Extent.WGS84', 'Coordinates'],
  docs: ['repo/src/entities/Globe.ts', 'repo/src/entities/Atmosphere.ts', 'repo/src/controls/GlobeControls.ts', 'repo/src/core/geographic/Coordinates.ts', 'repo/src/core/geographic/Extent.ts', 'repo/src/sources/StaticImageSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
