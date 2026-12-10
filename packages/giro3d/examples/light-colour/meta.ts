// giro3d example: Sun colour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sun colour',
  summary: 'The colour of a DirectionalLight tints the light-based map, from noon white to sunset orange.',
  section: 'Lighting',
  tags: ['MapLightingMode.LightBased', 'DirectionalLight.color'],
  docs: ['repo/src/entities/MapLightingOptions.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
