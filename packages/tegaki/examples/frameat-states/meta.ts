// tegaki example: frameAt States
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "frameAt States",
  summary:
    "engine.frameAt(time) gives every stroke's state at a moment: pending, drawing or done, with its eased progress. A second canvas colours the strokes by that state (grey, amber, green) while a time slider moves the controlled engine above.",
  section: "Strokes and frames",
  tags: ["engine.frameAt","StrokeState","pending","drawing","done","progress"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/strokeTimeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
