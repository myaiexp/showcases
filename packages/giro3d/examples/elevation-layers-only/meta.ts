// giro3d example: Shading elevation layers only
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shading elevation layers only',
  summary: 'With elevationLayersOnly, hillshade darkens the elevation colour map but leaves a colour layer\'s grid unshaded.',
  section: 'Lighting',
  tags: ['MapLightingOptions.elevationLayersOnly', 'ColorMap'],
  docs: ['repo/src/entities/MapLightingOptions.ts', 'repo/src/core/ColorMap.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
