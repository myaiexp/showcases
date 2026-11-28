// d3 example: Summary statistics on a sample
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Summary statistics on a sample",
  summary: "A normal sample is drawn as a strip, and the summary functions mark it: extent, mean, median, the quartiles from quantile, one deviation either side of the mean, and the least and greatest values. New samples arrive, so the markers move; the slider changes the sample size.",
  section: "d3-array",
  tags: ["extent","mean","median","quantile","deviation","variance","least","greatest","min","max","mode"],
  docs: ["repo/docs/d3-array/summarize.md","repo/docs/d3-random.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
