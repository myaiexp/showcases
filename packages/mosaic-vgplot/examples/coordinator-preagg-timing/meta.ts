// mosaic-vgplot example: Pre-aggregation on and off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pre-aggregation on and off",
  summary:
    "A cross-filtered pair of flight histograms is brushed by script, six times with pre-aggregation on and six times off. The readout gives the mean wait until every chart has updated.",
  section: "Core: Coordinator & clients",
  tags: ["preaggregator.enabled", "selection.pending", "crossfilter", "coordinator.clear", "intervalX"],
  docs: [
    "repo/docs/api/core/coordinator.md",
    "repo/docs/api/core/selection.md",
    "repo/docs/core/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
