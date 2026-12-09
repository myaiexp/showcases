// ag-charts example: Formatter Precedence
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Formatter Precedence',
  summary:
    'An axis label.formatter wins over the chart formatter for that axis, and the chart formatter wins over the defaults. Toggles switch each layer on to show which one the labels and tooltip come from.',
  section: 'Data Elements',
  tags: ['formatter', 'label.formatter'],
  docs: [
    `${D}/formatters/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
