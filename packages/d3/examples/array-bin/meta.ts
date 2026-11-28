// d3 example: Histogram: bin, thresholds, domain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Histogram: bin, thresholds, domain",
  summary: "d3.bin groups values into intervals with x0 and x1. The same lognormal sample is binned by a count, by explicit thresholds, and by thresholdSturges, thresholdScott and thresholdFreedmanDiaconis, and bars move as the rule changes. The slider sets the number of bins; bin.domain clips the range.",
  section: "d3-array",
  tags: ["bin","bin.thresholds","bin.domain","bin.value","thresholdSturges","thresholdScott","thresholdFreedmanDiaconis","ticks"],
  docs: ["repo/docs/d3-array/bin.md","repo/docs/d3-array/ticks.md","repo/docs/d3-random.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
