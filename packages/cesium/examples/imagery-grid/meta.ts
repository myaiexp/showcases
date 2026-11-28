// cesium example: Grid imagery provider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Grid imagery provider",
  summary:
    "GridImageryProvider adds a glowing graticule over the globe, with cell count and glow width to change.",
  section: "Imagery",
  tags: ["GridImageryProvider","cells","glowColor","glowWidth"],
  docs: [
    "repo/packages/engine/Source/Scene/GridImageryProvider.js",
    "repo/packages/engine/Source/Scene/ImageryLayerCollection.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
