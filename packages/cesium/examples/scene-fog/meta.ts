// cesium example: Fog and distance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fog and distance',
  summary:
    'scene.fog over computed hills seen from low down: density swells and clears, minimumBrightness keeps the far hills from going black, and the whole effect can be switched off.',
  section: 'Scene and lighting',
  tags: ['Fog.enabled', 'Fog.density', 'Fog.minimumBrightness', 'Scene.fog'],
  docs: [
    'repo/packages/engine/Source/Scene/Fog.js',
    'repo/packages/engine/Source/Scene/Scene.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
