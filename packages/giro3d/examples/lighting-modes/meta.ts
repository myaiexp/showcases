// giro3d example: Lighting modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lighting modes',
  summary: 'MapLightingMode.Hillshade and LightBased shade the same map: the first ignores scene lights, the second uses them.',
  section: 'Lighting',
  tags: ['MapLightingMode', 'DirectionalLight', 'AmbientLight'],
  docs: ['repo/src/entities/MapLightingOptions.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
