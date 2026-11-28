// d3 example: d3.timeout and d3.interval
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "d3.timeout and d3.interval",
  summary: "A row of beads, each lit by its own timer. d3.interval pulses on a steady beat, d3.timeout fires once after its delay and then schedules the next, and the third uses the optional time argument to line up with the others.",
  section: "d3-timer",
  tags: ["timeout","interval","timer","now"],
  docs: [
    "repo/docs/d3-timer.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
