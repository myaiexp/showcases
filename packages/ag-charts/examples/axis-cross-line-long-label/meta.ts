// ag-charts example: Cross Lines: Long Labels
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Cross Lines: Long Labels',
  summary:
    'A long range label is kept inside maxWidth and maxHeight by wrapping, shrinking towards minimumFontSize and truncating. Toggles switch the strategies on one at a time.',
  section: 'Axes',
  tags: ['label.maxWidth', 'label.maxHeight', 'label.wrapping', 'label.truncate'],
  docs: [
    `${D}/axes-cross-lines/index.mdoc`,
    `${D}/series-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
