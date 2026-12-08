// tegaki example: Nibs Visualised
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Nibs Visualised",
  summary:
    "A stroke's nibs are blobs the pen leaves at some points, placed along its path as an offset, radii in multiples of the ink width and an angle. An overlay outlines each nib's ellipse in cyan once the pen has reached it, on top of the ink it belongs to.",
  section: "Strokes and frames",
  tags: ["nibs","StrokeNib","frameAt","overlay"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/strokeTimeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
