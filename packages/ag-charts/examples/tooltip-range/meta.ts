// ag-charts example: Tooltip Range
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltip Range',
  summary:
    'tooltip.range accepts nearest, exact or a pixel distance. A scatter series with a small range only shows a tooltip when the pointer is close to a marker, while nearest always picks the closest one.',
  section: 'Interactivity',
  tags: ['tooltip.range', 'nearest', 'exact'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
