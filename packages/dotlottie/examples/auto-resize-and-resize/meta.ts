// dotlottie example: autoResize and resize()
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "autoResize and resize()",
  summary:
    "The canvas pixel size is read from its CSS box when the animation loads. If the box changes later, either renderConfig.autoResize does the re-read for you, or you call resize() yourself. Drag the width slider with autoResize off and the picture stretches until resize().",
  section: "Layout and rendering",
  tags: ['renderConfig', 'autoResize', 'resize'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/layout-styling-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
