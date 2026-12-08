// tegaki example: onFrame: Stroke Counter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "onFrame: Stroke Counter",
  summary:
    "An onFrame hook runs after every painted frame with the frame and the one before. Comparing the two finds strokes that just started, and this plugin flashes a DOM badge and bumps a counter for each, a visual tick with no sound.",
  section: "Writing plugins",
  tags: ["onFrame","frame.active","prev"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
