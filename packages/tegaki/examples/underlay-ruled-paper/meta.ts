// tegaki example: Underlay: Ruled Paper
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Underlay: Ruled Paper",
  summary:
    "An underlay hook paints under the ink every frame. This plugin ruls a baseline, an x-height and an ascender line under each line of text, found with groupStrokes, and its bounds hook widens the canvas so the guides reach past the letters.",
  section: "Writing plugins",
  tags: ["underlay","bounds","groupStrokes"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
