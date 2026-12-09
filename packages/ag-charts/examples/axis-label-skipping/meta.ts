// ag-charts example: Axis Label Skipping
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Axis Label Skipping',
  summary:
    'Labels that would come within minSpacing pixels of each other are skipped. A slider changes the gap on a dense category axis.',
  section: 'Axes',
  tags: ['label.minSpacing'],
  docs: [
    `${D}/axes-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
