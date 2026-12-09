// ag-charts example: Legend Series Toggling
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Legend Series Toggling',
  summary:
    'Clicking a legend item hides its series and a double click shows only that series. The toggles switch toggleSeries and preventHidingAll, and the log lists legendItemClick events.',
  section: 'Data Elements',
  tags: ['legend.toggleSeries', 'legend.preventHidingAll', 'legendItemClick'],
  docs: [
    `${D}/legend/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
