// cesium example: Directional light and sun light
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Directional light and sun light',
  summary:
    'Assign scene.light a DirectionalLight whose direction circles the towers, with its own colour and intensity, or switch back to the default SunLight that follows the clock.',
  section: 'Scene and lighting',
  tags: ['Scene.light', 'DirectionalLight', 'SunLight', 'intensity'],
  docs: [
    'repo/packages/engine/Source/Scene/Scene.js',
    'repo/packages/engine/Source/Scene/DirectionalLight.js',
    'repo/packages/engine/Source/Scene/Light.js',
    'repo/packages/engine/Source/Scene/SunLight.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
