// ag-charts example: Multi-Style Label Formatters
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Multi-Style Label Formatters',
  summary:
    'Series and axis label formatters may return an array of segments instead of a string. The bar labels show the value in large bold white text and a smaller semi-transparent unit on a second line, split with a newline.',
  section: 'Layout & Styling',
  tags: ['label.formatter', 'TextSegment', 'fontWeight', 'newline'],
  docs: [
    `${D}/text/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
