// tegaki example: head: A DOM Element Follows the Pen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "head: A DOM Element Follows the Pen",
  summary:
    "Every started stroke has a head: the pen at the end of its ink with x, y, angle and width. A ring and a tick, plain DOM elements, are moved to that head every animation frame, so they ride the pen across the canvas.",
  section: "Strokes and frames",
  tags: ["frameAt","head","StrokeHead","active"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/strokeTimeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
