// blockly example: Workspace Metrics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Workspace Metrics",
  summary: "Live readout of the metrics manager: SVG, view, content and scroll rectangles in pixel coordinates. Drag or zoom the workspace and the numbers follow.",
  section: "Workspace",
  tags: ["getMetricsManager","getViewMetrics","getContentMetrics","getScrollMetrics","getSvgMetrics"],
  docs: [
    "repo/packages/docs/docs/guides/configure/metrics_manager.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
