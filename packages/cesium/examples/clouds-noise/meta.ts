// cesium example: Cloud noise offset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cloud noise offset',
  summary:
    'CloudCollection.noiseOffset translates the shared noise texture, so three identical cloud billboards take on new shapes as the offset moves.',
  section: 'Clouds',
  tags: ['CloudCollection.noiseOffset', 'CloudCollection.noiseDetail', 'CumulusCloud'],
  docs: [
    'repo/packages/engine/Source/Scene/CloudCollection.js',
    'repo/packages/engine/Source/Scene/CumulusCloud.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
