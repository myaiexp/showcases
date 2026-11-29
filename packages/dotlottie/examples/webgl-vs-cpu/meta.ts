// dotlottie example: WebGL next to the CPU renderer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "WebGL next to the CPU renderer",
  summary:
    "The same animation on two canvases: the default CPU renderer on the left, the WebGL renderer on the right, each with its own draws-per-second count from the render event.",
  section: "Performance",
  tags: ['DotLottie', 'webgl', 'render', 'preload'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/gpu-rendering-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
