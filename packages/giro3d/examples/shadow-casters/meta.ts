// giro3d example: Shadows on the map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shadows on the map',
  summary: 'three.js towers cast shadows onto the terrain as the sun turns, and Map.receiveShadow switches the shadows on the map off.',
  section: 'Lighting',
  tags: ['Map.receiveShadow', 'Map.castShadow', 'DirectionalLight.castShadow'],
  docs: ['repo/src/entities/Map.ts', 'repo/src/entities/MapLightingOptions.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
