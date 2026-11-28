// d3 example: ticks, tickStep and nice
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "ticks, tickStep and nice",
  summary: "d3.ticks(start, stop, count) returns round values near a requested count, d3.tickStep the step between them, and d3.nice widens a domain to land on ticks. A number line shows the raw domain, the ticks for a count, and the nice-d domain; the domain endpoints and count wander and the three update together.",
  section: "d3-array",
  tags: ["ticks","tickStep","tickIncrement","nice","range","scaleLinear"],
  docs: ["repo/docs/d3-array/ticks.md","repo/docs/d3-scale/linear.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
