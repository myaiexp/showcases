// ag-charts example: Time Axis Parent Levels
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Time Axis Parent Levels',
  summary:
    'parentLevel adds a second row of labels and ticks for the parent unit of the data, such as the month above days. The toggle switches it on and off, and its label format is set per unit.',
  section: 'Axes',
  tags: ['parentLevel', 'label.format'],
  docs: [
    `${D}/axes-time/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
