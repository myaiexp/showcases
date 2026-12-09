// ag-charts example: Inferred Axis Types
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Inferred Axis Types',
  summary:
    'With no axes option, the x axis is inferred from the data: strings give a category axis, dates a time axis and numbers a number axis. The y axis is a number axis in all three.',
  section: 'Axes',
  tags: ['axes', 'category', 'time', 'number'],
  docs: [
    `${D}/axes-configuration/index.mdoc`,
    `${D}/axes-types/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
