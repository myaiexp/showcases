// ag-charts example: Unit Time: Custom Unit
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Unit Time: Custom Unit',
  summary:
    'A dataset with missing days needs an explicit unit. The select picks the inferred unit, a day unit, or a weekly unit made from day with step 7 and a Monday epoch.',
  section: 'Axes',
  tags: ['unit-time', 'unit', 'step', 'epoch'],
  docs: [
    `${D}/axes-time/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
