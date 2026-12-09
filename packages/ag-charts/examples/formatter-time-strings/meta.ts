// ag-charts example: Time Format Strings
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Time Format Strings',
  summary:
    'Time values are formatted with strftime-style directives. The select applies a different format string to the same axis labels and tooltip.',
  section: 'Data Elements',
  tags: ['formatter.x', 'strftime'],
  docs: [
    `${D}/formatters/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
