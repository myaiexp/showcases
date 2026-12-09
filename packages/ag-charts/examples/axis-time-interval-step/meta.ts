// ag-charts example: Time Axis Interval Step
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Time Axis Interval Step',
  summary:
    'interval.step on a time axis takes a unit such as month or an object with unit, step and epoch. The select picks how often the ticks and labels fall.',
  section: 'Axes',
  tags: ['interval.step', 'unit', 'epoch'],
  docs: [
    `${D}/axes-time/index.mdoc`,
    `${D}/axes-intervals/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
