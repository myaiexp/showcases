// ag-charts example: No Data Overlay
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'No Data Overlay',
  summary:
    'A chart with an empty data array shows a message over the plot area instead of empty axes. Cycling between empty and filled data shows the overlay come and go.',
  section: 'Layout & Styling',
  tags: ['overlays.noData', 'data'],
  docs: [
    `${D}/overlays/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
