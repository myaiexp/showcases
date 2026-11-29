// dotlottie example: The initial animation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The initial animation",
  summary:
    "manifest.initial.animation names the animation a multi-animation file opens on, so the file decides its own starting point. The same three animations are zipped three times with a different initial each time; activeAnimationId confirms what the player chose.",
  section: "dotLottie files",
  tags: ['manifest', 'initial', 'activeAnimationId'],
  docs: [
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/multi-animation-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
