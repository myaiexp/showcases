// dotlottie example: Move a player between canvases
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Move a player between canvases",
  summary:
    "setCanvas() reassigns a running player to a different canvas element. The animation keeps its frame and state and simply draws somewhere else, so one player can serve two panes in turn.",
  section: "Layout and rendering",
  tags: ['setCanvas', 'canvas', 'resize'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/layout-styling-md.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
