// ag-charts example: Bubble Markers and Labels
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Bubble Markers and Labels',
  summary:
    'Bubble series take the same marker styling as scatter. One series uses squares and the other circles with custom fills and strokes, and the second also shows a label from labelKey where the bubbles leave room.',
  section: 'Scatter & Bubble',
  tags: ['bubble', 'shape', 'fill', 'stroke', 'labelKey', 'label'],
  docs: [
    `${D}/bubble-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
