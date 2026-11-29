// dotlottie example: Render quality
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Render quality",
  summary:
    "renderConfig.quality (0 to 100) scales the resolution of the internal render surface: 100 is full size, lower values draw fewer pixels and are blurrier but cheaper. setRenderConfig() changes it on a running player.",
  section: "Layout and rendering",
  tags: ['renderConfig', 'quality', 'setRenderConfig'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/layout-styling-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
