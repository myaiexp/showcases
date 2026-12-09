// ag-charts example: Series Visibility Change Events
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Series Visibility Change Events',
  summary:
    'seriesVisibilityChange fires whenever a series or item is shown or hidden, usually by clicking a legend item, and carries the new visible state. The card toggles series from code with setState, which raises the same event.',
  section: 'Events',
  tags: ['seriesVisibilityChange', 'visible', 'seriesId', 'itemId'],
  docs: [
    `${D}/events/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
