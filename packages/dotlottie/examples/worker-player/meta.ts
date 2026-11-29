// dotlottie example: A player in a web worker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A player in a web worker",
  summary:
    "DotLottieWorker has the DotLottie API but renders off the main thread, so its methods return promises and property reads are awaited. The readout awaits isPlaying and currentFrame while the page thread stays free.",
  section: "Performance",
  tags: ['DotLottieWorker', 'isPlaying', 'currentFrame', 'play', 'pause'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/web-worker-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
