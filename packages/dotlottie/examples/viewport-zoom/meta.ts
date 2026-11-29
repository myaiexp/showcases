// dotlottie example: Zoom into a viewport
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom into a viewport",
  summary:
    "setViewport(x, y, width, height) draws the animation into a sub-rectangle of the canvas coordinates, so a viewport larger than the canvas zooms in and one that is offset pans. The sliders drive zoom and pan.",
  section: "Layout and rendering",
  tags: ['setViewport', 'animationSize'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/layout-styling-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
