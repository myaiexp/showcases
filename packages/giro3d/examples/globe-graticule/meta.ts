// giro3d example: Globe graticule
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Globe graticule',
  summary: 'The Globe draws its own latitude and longitude grid through the graticule option; set the step, colour and thickness in degrees.',
  section: 'Globe',
  tags: ['graticule', 'GraticuleOptions', 'Atmosphere'],
  docs: ['repo/src/entities/Globe.ts', 'repo/src/core/GraticuleOptions.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
