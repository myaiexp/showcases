// giro3d example: Sun and shadows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sun and shadows',
  summary: 'Light-based map shading: a three.js DirectionalLight circles the valley, shading its slopes and casting the mountains’ shadows across the map.',
  section: 'Highlights',
  tags: ['MapLightingMode.LightBased', 'castShadow', 'receiveShadow', 'DirectionalLight'],
  docs: ['repo/src/entities/MapLightingOptions.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
