// cesium example: Black and white, brightness, night vision
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Black and white, brightness, night vision',
  summary:
    'Three of the library\'s one-pass stages added to the scene and enabled in turn: createBlackAndWhiteStage (gradations), createBrightnessStage (brightness) and createNightVisionStage.',
  section: 'Post-processing',
  tags: ['PostProcessStageLibrary.createBlackAndWhiteStage', 'createBrightnessStage', 'createNightVisionStage', 'gradations'],
  docs: [
    'repo/packages/engine/Source/Scene/PostProcessStageLibrary.js',
    'repo/packages/engine/Source/Scene/PostProcessStageCollection.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
