// dotlottie example: The animation's own size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The animation\'s own size",
  summary:
    "animationSize() returns the intrinsic { width, height } the animation was authored at, whatever the canvas size is. The readout compares it with the canvas and the scale the default contain fit works out.",
  section: "Layout and rendering",
  tags: ['animationSize', 'layout', 'load'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/layout-styling-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
