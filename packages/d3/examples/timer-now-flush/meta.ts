// d3 example: d3.now and timerFlush: frame time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "d3.now and timerFlush: frame time",
  summary: "Every timer in one frame sees the same d3.now(), so animation stays in step. Bars show the gap between frames as measured by a d3.timer, and the flush button calls d3.timerFlush to run due timers immediately and logs what it found.",
  section: "d3-timer",
  tags: ["now","timer","timerFlush"],
  docs: [
    "repo/docs/d3-timer.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
