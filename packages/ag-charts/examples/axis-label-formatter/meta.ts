// ag-charts example: Axis Label Formatter
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Label Formatter',
  summary:
    'label.formatter is called for every label. The number axis multiplies by 100 and adds a percent sign, and the category axis decorates one label.',
  section: 'Axes',
  tags: ['label.formatter'],
  docs: [
    `${D}/axes-labels/index.mdoc`,
    `${D}/formatters/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
