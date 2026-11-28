// d3 example: d3.timer: a clock face
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "d3.timer: a clock face",
  summary: "d3.timer calls back about every frame with the milliseconds elapsed since it started. Three hands are turned from that single number, and a stop button calls timer.stop, then a restart button starts a new timer.",
  section: "d3-timer",
  tags: ["timer","timer.stop","now","timerFlush"],
  docs: [
    "repo/docs/d3-timer.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
