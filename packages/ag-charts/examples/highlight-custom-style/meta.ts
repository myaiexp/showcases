// ag-charts example: Custom Highlight Styles
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Custom Highlight Styles',
  summary:
    'Each part of the highlight has its own style object. The hovered marker turns yellow, the other markers in its series go maroon, the series itself turns red and the remaining series fade to 20 percent opacity.',
  section: 'Interactivity',
  tags: ['highlight.highlightedItem', 'unhighlightedItem', 'highlightedSeries', 'unhighlightedSeries'],
  docs: [
    `${D}/series-highlighting/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
