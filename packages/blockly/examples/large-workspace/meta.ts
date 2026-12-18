// blockly example: Large Workspace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Large Workspace',
  summary:
    'A game script of sixteen functions spread over a big workspace, with three navigation plugins: a positioned minimap whose focus region tracks the view, a zoom-to-fit control, and workspace search that highlights matches and greys the rest.',
  section: 'Highlights',
  tags: ['PositionedMinimap', 'ZoomToFitControl', 'WorkspaceSearch', 'searchAndHighlight', 'zoomToFit', 'scroll', 'getMetricsManager', 'move', 'zoom', 'PROCEDURE'],
  docs: [
    'repo/packages/plugins/workspace-minimap/README.md',
    'repo/packages/plugins/zoom-to-fit/README.md',
    'repo/packages/plugins/workspace-search/README.md',
    'repo/packages/docs/docs/guides/configure/move.mdx',
    'repo/packages/docs/docs/guides/configure/zoom.mdx',
    'repo/packages/docs/docs/guides/configure/metrics_manager.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/dynamic.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/procedures/overview.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
