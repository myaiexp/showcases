// ag-charts example: Bar Corner Radius
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Bar Corner Radius',
  summary:
    'cornerRadius rounds bar corners. On a stacked bar it should be set on every series in the stack, and the rounding is only drawn at the end of the stack. A slider grows the radius.',
  section: 'Bar',
  tags: ['bar', 'cornerRadius', 'stacked'],
  docs: [
    `${D}/bar-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
