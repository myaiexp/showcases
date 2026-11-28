// cesium example: Bloom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bloom',
  summary:
    'scene.postProcessStages.bloom makes bright points of light glow over a city; contrast, brightness, sigma and glowOnly change the effect.',
  section: 'Post-processing',
  tags: ['PostProcessStageCollection.bloom', 'bloom.uniforms', 'glowOnly', 'contrast'],
  docs: [
    'repo/packages/engine/Source/Scene/PostProcessStageCollection.js',
    'repo/packages/engine/Source/Scene/PostProcessStageLibrary.js',
    'repo/packages/engine/Source/Scene/PointPrimitiveCollection.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
