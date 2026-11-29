// dotlottie example: Preload the engine and wait for ready
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Preload the engine and wait for ready",
  summary:
    "DotLottie.preload() starts compiling the WASM renderer before any player exists and returns a promise. A player reports isReady and a ready event once its renderer is up, then load once its animation is in.",
  section: "Getting started",
  tags: ['preload', 'isReady', 'ready', 'isLoaded', 'load'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/getting-started/basic-usage-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
