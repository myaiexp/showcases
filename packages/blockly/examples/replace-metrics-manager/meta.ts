// blockly example: Replace the Metrics Manager
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Replace the Metrics Manager",
  summary: "A MetricsManager subclass adds 300 pixels of extra scroll room on every side, injected through the plugins option. Compare how far you can scroll with the stock manager.",
  section: "Workspace",
  tags: ["plugins.metricsManager","MetricsManager","getScrollMetrics"],
  docs: [
    "repo/packages/docs/docs/guides/configure/customization.mdx",
    "repo/packages/docs/docs/guides/configure/metrics_manager.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
