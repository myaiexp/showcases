// dotlottie example: Load a parsed JSON object
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Load a parsed JSON object",
  summary:
    "data also takes an object you already parsed. Because it is plain JSON, the page can change it before handing it over: this one rescales the frame rate (fr) and reloads, which changes the speed without touching the player.",
  section: "Loading animations",
  tags: ['data', 'object', 'load', 'fr'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/loading-animations-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
