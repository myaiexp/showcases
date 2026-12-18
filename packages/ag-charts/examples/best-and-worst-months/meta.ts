// ag-charts example: Best and Worst Months
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Best and Worst Months',
  summary:
    'A series itemStyler runs once per bar and paints the best month green, the worst red and the rest grey; a label itemStyler hides every label but those two. A range cross line shades one standard deviation around the dashed mean line. Each new year recomputes all of it.',
  section: 'Highlights',
  tags: ['itemStyler', 'label.itemStyler', 'crossLines', 'range', 'cornerRadius', 'update'],
  docs: [
    `${D}/stylers/index.mdoc`,
    `${D}/axes-cross-lines/index.mdoc`,
    `${D}/series-labels/index.mdoc`,
    `${D}/bar-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
