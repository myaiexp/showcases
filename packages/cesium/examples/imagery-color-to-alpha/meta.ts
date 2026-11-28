// cesium example: Imagery colourToAlpha
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Imagery colourToAlpha",
  summary:
    "A flat magenta overlay painted on a canvas, with colorToAlpha turning the magenta transparent so only the rings remain.",
  section: "Imagery",
  tags: ["ImageryLayer.colorToAlpha","colorToAlphaThreshold","SingleTileImageryProvider.fromUrl"],
  docs: [
    "repo/packages/engine/Source/Scene/ImageryLayer.js",
    "repo/packages/engine/Source/Scene/SingleTileImageryProvider.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
