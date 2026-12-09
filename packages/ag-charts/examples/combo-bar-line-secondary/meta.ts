// ag-charts example: Bar and Line Combination
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Bar and Line Combination',
  summary:
    'A combination chart lists series of different types, each with an explicit type. Bars show portions on the primary axis while the line, bound to a secondary axis through yKeyAxis, shows the average on a different scale.',
  section: 'Combination',
  tags: ['bar', 'line', 'yKeyAxis', 'axes', 'combination'],
  docs: [
    `${D}/combination-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
