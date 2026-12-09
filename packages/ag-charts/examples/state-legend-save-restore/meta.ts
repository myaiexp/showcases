// ag-charts example: Saving and Restoring State
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Saving and Restoring State',
  summary:
    'getState() returns the chart\'s dynamic state, here which series are hidden in the legend, and setState() puts it back. Hide some series with the legend, click Save, change things, then Restore. The card toggles series and restores them on a timer.',
  section: 'Chart API',
  tags: ['getState', 'setState', 'legend', 'AgChartState'],
  docs: [
    `${D}/api-state/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
