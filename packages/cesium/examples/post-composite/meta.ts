// cesium example: Composite stages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Composite stages',
  summary:
    'A PostProcessStageComposite chains the library\'s blur stage with a tint stage of our own, runs them in series and switches them on and off as one; stages stay reachable with get().',
  section: 'Post-processing',
  tags: ['PostProcessStageComposite', 'PostProcessStageLibrary.createBlurStage', 'get', 'enabled'],
  docs: [
    'repo/packages/engine/Source/Scene/PostProcessStageComposite.js',
    'repo/packages/engine/Source/Scene/PostProcessStageLibrary.js',
    'repo/packages/engine/Source/Scene/PostProcessStage.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
