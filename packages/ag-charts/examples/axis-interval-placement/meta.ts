// ag-charts example: Axis Interval: Placement
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Interval: Placement',
  summary:
    'On a category axis, ticks and grid lines sit between categories by default. interval.placement: \'on\' moves them onto each category. The bands are alternating band shading.',
  section: 'Axes',
  tags: ['interval.placement', 'gridLine.style'],
  docs: [
    `${D}/axes-intervals/index.mdoc`,
    `${D}/axes-grid-lines/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
