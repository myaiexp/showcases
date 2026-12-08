// tegaki example: Overlay: Pen at the Tip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Overlay: Pen at the Tip",
  summary:
    "An overlay hook paints over the ink every frame. This one draws a small pencil with canvas paths at the head of every stroke being drawn, rotated by a fixed lean, and a bounds hook leaves room for it past the ink.",
  section: "Writing plugins",
  tags: ["overlay","frame.active","head","bounds"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
