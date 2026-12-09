// ag-charts example: Label Boxes
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Label Boxes',
  summary:
    'Series labels and axis labels are drawn inside boxes with their own fill, border, corner radius and padding. The bar labels use a light fill with per-side padding, and the category axis labels get a darker pill.',
  section: 'Layout & Styling',
  tags: ['label.fill', 'label.border', 'label.cornerRadius', 'label.padding', 'axis label'],
  docs: [
    `${D}/fills-borders/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
