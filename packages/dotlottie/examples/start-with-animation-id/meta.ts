// dotlottie example: Start on a chosen animation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Start on a chosen animation",
  summary:
    "animationId in the constructor picks which animation of a multi-animation file loads first, instead of the first in the manifest. Three players read the same file and each starts on a different id.",
  section: "Multi-animation",
  tags: ['animationId', 'activeAnimationId', 'manifest'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/multi-animation-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
