// cesium example: Ambient occlusion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ambient occlusion',
  summary:
    'scene.postProcessStages.ambientOcclusion shades creases between towers; its intensity, bias, lengthCap and stepSize uniforms are tunable, and ambientOcclusionOnly shows the occlusion term alone.',
  section: 'Post-processing',
  tags: ['PostProcessStageCollection.ambientOcclusion', 'ambientOcclusionOnly', 'intensity', 'lengthCap'],
  docs: [
    'repo/packages/engine/Source/Scene/PostProcessStageCollection.js',
    'repo/packages/engine/Source/Scene/PostProcessStageLibrary.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
