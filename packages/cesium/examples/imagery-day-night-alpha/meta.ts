// cesium example: Imagery dayAlpha and nightAlpha
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Imagery dayAlpha and nightAlpha",
  summary:
    "A grid layer with dayAlpha 0 and nightAlpha 1 appears only on the dark side of a lit, rotating globe.",
  section: "Imagery",
  tags: ["ImageryLayer.dayAlpha","ImageryLayer.nightAlpha","Globe.enableLighting"],
  docs: [
    "repo/packages/engine/Source/Scene/ImageryLayer.js",
    "repo/packages/engine/Source/Scene/Globe.js",
    "repo/packages/engine/Source/Scene/GridImageryProvider.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
