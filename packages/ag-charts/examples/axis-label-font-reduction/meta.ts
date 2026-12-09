// ag-charts example: Axis Label Font Size Reduction
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Label Font Size Reduction',
  summary:
    'With minimumFontSize set, a label that does not fit shrinks towards that size instead of being cut off. A slider narrows maxWidth to force it.',
  section: 'Axes',
  tags: ['label.minimumFontSize', 'label.maxWidth'],
  docs: [
    `${D}/axes-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
