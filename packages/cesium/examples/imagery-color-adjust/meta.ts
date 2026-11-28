// cesium example: Imagery colour adjustment
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Imagery colour adjustment",
  summary:
    "Brightness, contrast, hue, saturation and gamma on the base layer; the card cycles four looks.",
  section: "Imagery",
  tags: ["ImageryLayer.brightness","ImageryLayer.contrast","ImageryLayer.hue","ImageryLayer.saturation","ImageryLayer.gamma"],
  docs: [
    "repo/packages/engine/Source/Scene/ImageryLayer.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
