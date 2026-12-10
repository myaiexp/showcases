// giro3d example: Spherical panorama
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spherical panorama',
  summary: 'A SphericalPanorama shows an equirectangular picture painted in code (the valley\'s skyline) from inside the sphere; drag to look around.',
  section: 'Scene and Entities',
  tags: ['SphericalPanorama', 'FirstPersonControls', 'Extent.fullEquirectangularProjection', 'StaticImageSource'],
  docs: ['repo/src/entities/SphericalPanorama.ts', 'repo/src/controls/FirstPersonControls.ts', 'repo/src/sources/StaticImageSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
