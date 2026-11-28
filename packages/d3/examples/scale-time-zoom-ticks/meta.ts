// d3 example: Time scale: ticks at every zoom level
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Time scale: ticks at every zoom level",
  summary: "scaleTime picks tick intervals to fit the span, and its multi-scale tickFormat switches from years to months to days to hours to seconds as the domain narrows. Five axes show the same scale at five zoom levels.",
  section: "d3-scale",
  tags: ["scaleTime","time.ticks","time.tickFormat","time.domain"],
  docs: [
    "repo/docs/d3-scale/time.md",
    "repo/docs/d3-axis.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
