// tegaki example: Timing Hook: Steady Pace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Timing Hook: Steady Pace",
  summary:
    "A timing hook replaces when each stroke draws. The docs' steady plugin gives every stroke the same pace in ems of line per second, one after another, so long strokes take longer than short ones; a slider sets the pace and the readout compares both timelines.",
  section: "Writing plugins",
  tags: ["timing","TegakiTimingContext","engine.duration"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
