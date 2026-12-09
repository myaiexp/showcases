// ag-charts example: Unit Time Axis
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Unit Time Axis',
  summary:
    'A unit-time axis gives every unit of time, here a month, its own evenly spaced band, even though months have different lengths. The unit is inferred from the data.',
  section: 'Axes',
  tags: ['unit-time'],
  docs: [
    `${D}/axes-time/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
