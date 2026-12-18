// dotlottie example: Animation wall
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Animation wall',
  summary:
    'Twelve players on twelve canvases, each its own DotLottie with a different animation and speed. They share one compiled WASM renderer; whole-frame rendering (useFrameInterpolation: false) and a 1× pixel ratio keep the wall cheap.',
  section: 'Highlights',
  tags: ['useFrameInterpolation', 'setUseFrameInterpolation', 'renderConfig.devicePixelRatio', 'speed', 'setMode', 'isPlaying'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/advanced/performance-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/playback-control-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
