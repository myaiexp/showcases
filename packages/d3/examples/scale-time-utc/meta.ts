// d3 example: Time scale: local time against UTC
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Time scale: local time against UTC",
  summary: "scaleTime and scaleUtc over the same two instants. Local ticks land on local midnights, UTC ticks on UTC midnights, so the two axes drift apart by the viewer's own offset.",
  section: "d3-scale",
  tags: ["scaleTime","scaleUtc","time.ticks","time.nice"],
  docs: [
    "repo/docs/d3-scale/time.md",
    "repo/docs/d3-time-format.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
