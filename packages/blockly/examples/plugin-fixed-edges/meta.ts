// blockly example: Fixed Edges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fixed Edges",
  summary: "The top and left edges of the scroll area are fixed, so the program can never be dragged away from its starting corner. Right and bottom stay free.",
  section: "Workspace Plugins",
  tags: ["@blockly/fixed-edges","FixedEdgesMetricsManager","setFixedEdges","plugins.metricsManager"],
  docs: [
    "repo/packages/plugins/fixed-edges/README.md",
    "repo/packages/docs/docs/guides/configure/metrics_manager.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
