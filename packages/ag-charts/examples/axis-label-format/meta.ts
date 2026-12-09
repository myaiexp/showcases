// ag-charts example: Axis Label Format Strings
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Label Format Strings',
  summary:
    'label.format takes a static format string: a strftime-style string on the time axis and a number format with a dollar sign, padding and two decimals on the number axis.',
  section: 'Axes',
  tags: ['label.format'],
  docs: [
    `${D}/axes-labels/index.mdoc`,
    `${D}/formatters/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
