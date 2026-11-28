// cesium example: A custom post-process stage
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom post-process stage',
  summary:
    'new PostProcessStage with a fragment shader that pixelates, posterises and scan-lines the frame; its uniforms are functions re-read every frame, driven from sliders and a clock.',
  section: 'Post-processing',
  tags: ['PostProcessStage', 'fragmentShader', 'uniforms', 'colorTexture'],
  docs: [
    'repo/packages/engine/Source/Scene/PostProcessStage.js',
    'repo/packages/engine/Source/Scene/PostProcessStageCollection.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
