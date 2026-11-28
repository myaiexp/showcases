// cesium example: Distance display condition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Distance display condition",
  summary:
    "Labels that show only up close and boxes that show only from far, swapped by DistanceDisplayCondition as the camera rises and sinks.",
  section: "Entities",
  tags: ["DistanceDisplayCondition","distanceDisplayCondition"],
  docs: [
    "repo/packages/core/Source/DistanceDisplayCondition.js",
    "repo/packages/engine/Source/DataSources/BoxGraphics.js",
    "repo/packages/engine/Source/DataSources/LabelGraphics.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
