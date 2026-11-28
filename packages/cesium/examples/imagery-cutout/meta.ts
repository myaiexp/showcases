// cesium example: Imagery cutout rectangle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Imagery cutout rectangle",
  summary:
    "cutoutRectangle cuts a moving window through the top layer to a grid layer beneath.",
  section: "Imagery",
  tags: ["ImageryLayer.cutoutRectangle","GridImageryProvider","Rectangle"],
  docs: [
    "repo/packages/engine/Source/Scene/ImageryLayer.js",
    "repo/packages/engine/Source/Scene/GridImageryProvider.js",
    "repo/packages/core/Source/Rectangle.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
