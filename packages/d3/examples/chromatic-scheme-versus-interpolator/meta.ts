// d3 example: A scheme[k] against its interpolator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A scheme[k] against its interpolator",
  summary: "schemeBlues[k] holds k hand-picked colours, while interpolateBlues is a continuous ramp you can sample at any count. The same ten bars are coloured by each, with k as the slider.",
  section: "d3-scale-chromatic",
  tags: ["schemeBlues","interpolateBlues","schemeYlOrRd","interpolateYlOrRd","scaleQuantize","d3.quantize"],
  docs: [
    "repo/docs/d3-scale-chromatic/sequential.md",
    "repo/docs/d3-scale/quantize.md",
    "repo/docs/d3-interpolate/value.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
