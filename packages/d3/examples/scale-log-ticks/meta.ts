// d3 example: Log scale: base and ticks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Log scale: base and ticks",
  summary: "scaleLog spaces powers of its base evenly. Change the base and the ticks regroup, with ticks(count) filling in the 2-to-9 steps between decades and a tickFormat that only labels some of them.",
  section: "d3-scale",
  tags: ["scaleLog","log.base","log.ticks","log.tickFormat","log.nice"],
  docs: [
    "repo/docs/d3-scale/log.md",
    "repo/docs/d3-format.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
