// cesium example: Model light colour and image-based lighting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Model light colour and image-based lighting',
  summary:
    'Three identical airliners: the left is untouched, the middle has lightColor swept from dim to bright, the right has its ImageBasedLighting factor faded in and out.',
  section: 'Models',
  tags: ['Model.lightColor', 'ImageBasedLighting', 'imageBasedLightingFactor'],
  docs: [
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/engine/Source/Scene/ImageBasedLighting.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
