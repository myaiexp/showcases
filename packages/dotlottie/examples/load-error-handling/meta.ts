// dotlottie example: Handle load errors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Handle load errors",
  summary:
    "Feed the player data it cannot use (not JSON, cut-off JSON, an empty object, bytes that are not a ZIP) and listen for loadError, whose event carries the Error. A good animation afterwards loads normally.",
  section: "Loading animations",
  tags: ['loadError', 'isLoaded', 'load'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/loading-animations-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/getting-started/examples-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
