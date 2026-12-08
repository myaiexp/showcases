// tegaki example: Bounds: Room for a Halo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Bounds: Room for a Halo",
  summary:
    "The canvas reaches only a little past the ink, so anything a plugin paints further out is cut off. Both panes draw the same big halo at the pen; only the right one has a bounds hook returning an expanded box, so its canvas grows to hold it.",
  section: "Writing plugins",
  tags: ["bounds","overlay","expandBox","unionBoxes"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
