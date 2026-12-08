// tegaki example: engine.strokes as a Timeline Chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "engine.strokes as a Timeline Chart",
  summary:
    "engine.strokes lists every stroke with its glyph entry, its strokeIndex in the glyph, and its start and duration in seconds. A canvas chart draws one bar per stroke from exactly those numbers, with a playhead on engine.currentTime.",
  section: "Strokes and frames",
  tags: ["engine.strokes","StrokeInstance","start","duration","currentTime"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
