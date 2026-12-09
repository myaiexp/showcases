// ag-charts example: Series Area Padding
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Series Area Padding',
  summary:
    'seriesArea.padding adds space inside the plot so markers and labels near the edge do not collide with the axes or legend. The border makes the padded area visible, and a slider grows the padding.',
  section: 'Layout & Styling',
  tags: ['seriesArea.padding', 'seriesArea.border'],
  docs: [
    `${D}/layout/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
