// blockly example: Zoom Limits and Speed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom Limits and Speed",
  summary: "Zoom is clamped between 0.6 and 1.6 and each step multiplies the scale by 1.5. Press the zoom buttons repeatedly and watch the scale stop at the limits.",
  section: "Workspace",
  tags: ["zoom.minScale","zoom.maxScale","zoom.scaleSpeed","startScale","setScale"],
  docs: [
    "repo/packages/docs/docs/guides/configure/zoom.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
