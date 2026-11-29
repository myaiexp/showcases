// dotlottie example: The WebGL renderer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The WebGL renderer",
  summary:
    "Importing DotLottie from the /webgl entry swaps the CPU rasteriser for WebGL2 with the same API. It needs its own WASM binary, set once in shared code. A loadError from a canvas that cannot make a WebGL2 context is reported here.",
  section: "Performance",
  tags: ['DotLottie', 'webgl', 'loadError', 'preload'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/gpu-rendering-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
