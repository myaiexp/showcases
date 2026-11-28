// cesium example: Custom imagery provider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Custom imagery provider",
  summary:
    "A hand-written provider whose requestImage paints a Mandelbrot set into a canvas for each tile Cesium asks for.",
  section: "Imagery",
  tags: ["ImageryProvider","requestImage","GeographicTilingScheme","tileXYToRectangle"],
  docs: [
    "repo/packages/engine/Source/Scene/ImageryProvider.js",
    "repo/packages/engine/Source/Scene/ImageryLayer.js",
    "repo/packages/engine/Source/Scene/ImageryLayerCollection.js",
    "repo/packages/engine/Source/Core/GeographicTilingScheme.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
