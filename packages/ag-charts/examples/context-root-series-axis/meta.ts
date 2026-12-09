// ag-charts example: Context Object
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Context Object',
  summary:
    'The context option attaches your own data to callbacks. The root context reaches the x axis formatter, the series context reaches that series\' itemStyler and tooltip renderer, and the axis context reaches the y axis label formatter. A select changes the currency context.',
  section: 'Chart API',
  tags: ['context', 'formatter', 'itemStyler', 'tooltip.renderer'],
  docs: [
    `${D}/context/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
