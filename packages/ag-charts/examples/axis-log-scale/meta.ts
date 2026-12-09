// ag-charts example: Log Axis
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Log Axis',
  summary:
    'A log axis spaces equal percentage changes equally, so values from 1 to 100000 share one chart. The select changes the logarithm base and interval.minSpacing thins the ticks.',
  section: 'Axes',
  tags: ['type: \'log\'', 'base', 'interval.minSpacing'],
  docs: [
    `${D}/axes-types/index.mdoc`,
    `${D}/axes-intervals/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
