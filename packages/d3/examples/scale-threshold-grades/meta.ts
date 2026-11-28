// d3 example: Threshold scale: explicit cut points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Threshold scale: explicit cut points",
  summary: "scaleThreshold maps by cut points you choose: n thresholds, n + 1 outputs. Move the pass marks and every score's grade colour is redone, with invertExtent giving each class's bounds.",
  section: "d3-scale",
  tags: ["scaleThreshold","threshold.domain","threshold.range","threshold.invertExtent"],
  docs: [
    "repo/docs/d3-scale/threshold.md",
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
