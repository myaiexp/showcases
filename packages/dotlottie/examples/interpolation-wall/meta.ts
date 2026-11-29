// dotlottie example: A wall of players without interpolation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A wall of players without interpolation",
  summary:
    "Twelve players on one page, drawn at once. With useFrameInterpolation on each redraws every display frame; off, only when the whole frame number changes. The counter totals the render events per second across the wall.",
  section: "Performance",
  tags: ['useFrameInterpolation', 'setUseFrameInterpolation', 'render'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
