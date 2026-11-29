// dotlottie example: The frame and render events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The frame and render events",
  summary:
    "Both fire while the animation runs. render fires for every draw, frame only when the current frame changes enough to matter; with frame interpolation off they match. The counters show events per second for each.",
  section: "Events",
  tags: ['frame', 'render', 'currentFrame', 'useFrameInterpolation'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
