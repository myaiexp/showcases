// ag-charts example: Axis Position
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Position',
  summary:
    'The position option places each axis on the top, bottom, left or right edge. The select moves the x axis and a secondary y axis around the chart, and axes on one edge sit side by side.',
  section: 'Axes',
  tags: ['position', 'top', 'bottom', 'left', 'right'],
  docs: [
    `${D}/axes-position/index.mdoc`,
    `${D}/axes-secondary/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
