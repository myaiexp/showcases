// ag-charts example: Number Format Strings
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Number Format Strings',
  summary:
    'A static format string such as $#{0>6.2f} formats numbers. The select tries a currency, SI prefix, percent, comma grouping and padded formats on the same values.',
  section: 'Data Elements',
  tags: ['formatter.y', 'format strings'],
  docs: [
    `${D}/formatters/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
