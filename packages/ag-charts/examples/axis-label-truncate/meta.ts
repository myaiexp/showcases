// ag-charts example: Axis Label Truncation
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Label Truncation',
  summary:
    'truncate: true shortens labels that exceed maxWidth with an ellipsis, and hovering the label shows the full text. Without it the label is hidden when it cannot fit.',
  section: 'Axes',
  tags: ['label.truncate', 'label.maxWidth'],
  docs: [
    `${D}/axes-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
