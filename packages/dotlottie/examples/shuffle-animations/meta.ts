// dotlottie example: Shuffle through a file
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Shuffle through a file",
  summary:
    "Instead of marching in order, each complete picks a random other animation from manifest.animations and loads it; a history strip records what has played.",
  section: "Multi-animation",
  tags: ['complete', 'loadAnimation', 'manifest'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/multi-animation-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
