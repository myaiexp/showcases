// dotlottie example: An animation switcher
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "An animation switcher",
  summary:
    "Builds one button per entry in manifest.animations after load, and loadAnimation(id) switches to it. activeAnimationId reads which one is showing.",
  section: "Multi-animation",
  tags: ['loadAnimation', 'activeAnimationId', 'manifest'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/multi-animation-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/getting-started/examples-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
