// giro3d example: Ambient light
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ambient light',
  summary: 'In light-based mode a fixed sun lights the valley while the AmbientLight intensity decides how dark the far slopes are.',
  section: 'Lighting',
  tags: ['MapLightingMode.LightBased', 'AmbientLight'],
  docs: ['repo/src/entities/MapLightingOptions.ts', 'repo/src/entities/Map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
