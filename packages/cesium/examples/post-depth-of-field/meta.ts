// cesium example: Depth of field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Depth of field',
  summary:
    'PostProcessStageLibrary.createDepthOfFieldStage blurs everything away from a focalDistance; the focus is racked back and forth across a block of towers, with sigma controlling the blur.',
  section: 'Post-processing',
  tags: ['PostProcessStageLibrary.createDepthOfFieldStage', 'focalDistance', 'sigma', 'PostProcessStageComposite'],
  docs: [
    'repo/packages/engine/Source/Scene/PostProcessStageLibrary.js',
    'repo/packages/engine/Source/Scene/PostProcessStageCollection.js',
    'repo/packages/engine/Source/Scene/PostProcessStageComposite.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
