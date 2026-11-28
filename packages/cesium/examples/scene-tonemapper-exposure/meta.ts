// cesium example: HDR, tonemapper and exposure
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'HDR, tonemapper and exposure',
  summary:
    'scene.highDynamicRange with the Tonemapper choices (ACES, FILMIC, PBR_NEUTRAL, REINHARD, MODIFIED_REINHARD), a postProcessStages.exposure and the scene light\'s intensity on a brightly lit airliner.',
  section: 'Scene and lighting',
  tags: ['Scene.highDynamicRange', 'Tonemapper', 'PostProcessStageCollection.exposure', 'Light.intensity'],
  docs: [
    'repo/packages/engine/Source/Scene/Scene.js',
    'repo/packages/engine/Source/Scene/Tonemapper.js',
    'repo/packages/engine/Source/Scene/PostProcessStageCollection.js',
    'repo/packages/engine/Source/Scene/Light.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
