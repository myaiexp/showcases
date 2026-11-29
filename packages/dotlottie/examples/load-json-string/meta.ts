// dotlottie example: Load a Lottie JSON string
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Load a Lottie JSON string",
  summary:
    "Pass the animation as a string of Lottie JSON in the data option. The page shows the string\'s length and its opening characters, which is all the player needs: no URL, no request.",
  section: "Loading animations",
  tags: ['data', 'string', 'autoplay', 'loop'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/loading-animations-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/getting-started/basic-usage-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
