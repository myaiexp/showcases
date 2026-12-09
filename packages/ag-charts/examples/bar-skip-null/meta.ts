// ag-charts example: Skip Null Bars
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Skip Null Bars',
  summary:
    'Bars with null, undefined or missing values normally still take up their space in the category. skipNullBars on the category axis closes those gaps, and a toggle compares them.',
  section: 'Data Elements',
  tags: ['skipNullBars'],
  docs: [
    `${D}/bars/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
