// d3 example: timer.restart: reusing one timer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "timer.restart: reusing one timer",
  summary: "One timer object, restarted with a new callback every few seconds. The ball first orbits, then bounces, then spirals, all driven by the same timer.restart with the delay and time arguments, so the callback's elapsed counts from each restart.",
  section: "d3-timer",
  tags: ["timer","timer.restart","timer.stop","now"],
  docs: [
    "repo/docs/d3-timer.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
