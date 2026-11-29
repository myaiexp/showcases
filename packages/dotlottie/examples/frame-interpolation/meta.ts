// dotlottie example: Frame interpolation on and off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Frame interpolation on and off",
  summary:
    "With useFrameInterpolation on, the player draws at the display\'s refresh rate; off, it redraws only when the whole frame number changes. The render event counts the draws per second.",
  section: "Playback",
  tags: ['setUseFrameInterpolation', 'useFrameInterpolation', 'render'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
