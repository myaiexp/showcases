// dotlottie example: Replace an animation with load()
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Replace an animation with load()",
  summary:
    "load() swaps the animation on a live player and replaces its configuration, so playback options travel in the same call. One player here steps through JSON strings and a .lottie file.",
  section: "Loading animations",
  tags: ['load', 'data', 'autoplay', 'loop', 'speed'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/loading-animations-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
