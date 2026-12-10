// giro3d example: Atmosphere wavelengths
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Atmosphere wavelengths',
  summary: 'An Atmosphere scatters three wavelengths of light: change the red, green and blue values and the sky of the planet turns to another colour.',
  section: 'Globe',
  tags: ['Atmosphere', 'redWavelength', 'greenWavelength', 'blueWavelength', 'thickness', 'setSunPosition'],
  docs: ['repo/src/entities/Atmosphere.ts', 'repo/src/entities/Globe.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
