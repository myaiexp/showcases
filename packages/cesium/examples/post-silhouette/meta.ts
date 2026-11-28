// cesium example: Silhouette and edge detection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Silhouette and edge detection',
  summary:
    'createSilhouetteStage outlines only the models in its selected list, createEdgeDetectionStage outlines every edge; colour and length are uniforms of both.',
  section: 'Post-processing',
  tags: ['PostProcessStageLibrary.createSilhouetteStage', 'createEdgeDetectionStage', 'PostProcessStage.selected'],
  docs: [
    'repo/packages/engine/Source/Scene/PostProcessStageLibrary.js',
    'repo/packages/engine/Source/Scene/PostProcessStage.js',
    'repo/packages/engine/Source/Scene/PostProcessStageCollection.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
