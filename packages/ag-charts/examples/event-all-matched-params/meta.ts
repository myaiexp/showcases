// ag-charts example: allMatchedParams
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'allMatchedParams',
  summary:
    'Click events carry allMatchedParams, every element under the click point and not only the winning one. Clicking where a marker sits on a cross line lists both the series node and the cross line, each with its own event type.',
  section: 'Events',
  tags: ['allMatchedParams', 'crossLineClick', 'seriesNodeClick', 'type'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
