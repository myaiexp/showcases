// dotlottie example: Device pixel ratio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Device pixel ratio",
  summary:
    "renderConfig.devicePixelRatio sets how many canvas pixels the player draws per CSS pixel. A low value renders fewer pixels (cheaper, blurrier); setRenderConfig() plus resize() applies a new one. The readout shows the canvas\'s real pixel size.",
  section: "Layout and rendering",
  tags: ['renderConfig', 'devicePixelRatio', 'setRenderConfig', 'resize'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/layout-styling-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
