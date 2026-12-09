// ag-charts example: Area and Line Combination
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Area and Line Combination',
  summary:
    'An area series for volume and a line series for price are combined, and the line is plotted on a secondary axis with a different scale. The legend lists both series, and the tooltip shows each type\'s own fields.',
  section: 'Combination',
  tags: ['area', 'line', 'yKeyAxis', 'axes', 'combination'],
  docs: [
    `${D}/combination-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
