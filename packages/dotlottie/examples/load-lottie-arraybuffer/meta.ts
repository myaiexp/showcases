// dotlottie example: Load a .lottie ArrayBuffer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Load a .lottie ArrayBuffer",
  summary:
    "A .lottie file is a ZIP; hand its bytes to data as an ArrayBuffer and the player unpacks it. Once loaded, the manifest lists what was inside.",
  section: "Loading animations",
  tags: ['data', 'ArrayBuffer', 'manifest', '.lottie'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/loading-animations-md.md',
    'pages/docs-lottiefiles-com/en/format/dotlottie/structure-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
