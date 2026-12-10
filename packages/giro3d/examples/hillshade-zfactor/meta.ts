// giro3d example: Hillshade z-factor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hillshade z-factor',
  summary: 'Vertical exaggeration applied to slopes before shading, which deepens the shade without changing the geometry.',
  section: 'Lighting',
  tags: ['MapLightingOptions.zFactor'],
  docs: ['repo/src/entities/MapLightingOptions.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
