// cesium example: Imagery layer order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Imagery layer order",
  summary:
    "Three overlapping translucent layers reordered with raise, lower, raiseToTop and lowerToBottom.",
  section: "Imagery",
  tags: ["ImageryLayerCollection.raise","ImageryLayerCollection.lower","raiseToTop","lowerToBottom"],
  docs: [
    "repo/packages/engine/Source/Scene/ImageryLayerCollection.js",
    "repo/packages/engine/Source/Scene/ImageryLayer.js",
    "repo/packages/engine/Source/Scene/SingleTileImageryProvider.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
