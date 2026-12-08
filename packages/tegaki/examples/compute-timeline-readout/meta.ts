// tegaki example: computeTimeline Readout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "computeTimeline Readout",
  summary:
    "computeTimeline(text, font, timing) returns the schedule without an engine: a total duration and one entry per character with its offset and duration. Type any text to read the numbers, no drawing involved.",
  section: "Timeline",
  tags: ["computeTimeline","Timeline","TimelineEntry"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/timeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
