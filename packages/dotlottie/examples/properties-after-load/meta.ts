// dotlottie example: Properties are empty until load
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Properties are empty until load",
  summary:
    "Frames, duration, manifest and markers exist only once the animation has loaded. This player is read at three moments: right after construction, on ready, and on load.",
  section: "Loading animations",
  tags: ['isLoaded', 'isReady', 'totalFrames', 'duration', 'manifest', 'load'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/loading-animations-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
