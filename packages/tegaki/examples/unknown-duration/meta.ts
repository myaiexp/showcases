// tegaki example: Unknown Glyph Duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Unknown Glyph Duration",
  summary:
    "Characters the font has no strokes for are not drawn, but they still take unknownDuration seconds on the timeline. A slider stretches that pause between letters of a text that mixes in a few symbols.",
  section: "Timeline",
  tags: ["timing","unknownDuration"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/timeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
