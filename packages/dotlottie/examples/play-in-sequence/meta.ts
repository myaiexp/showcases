// dotlottie example: Play animations in sequence
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Play animations in sequence",
  summary:
    "On each complete event the player loads the next animation from the manifest, wrapping round at the end. Loop is off so every animation runs once.",
  section: "Multi-animation",
  tags: ['complete', 'loadAnimation', 'manifest', 'activeAnimationId'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/multi-animation-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
