// ag-charts example: Tooltips on Captions and Legend
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltips on Captions and Legend',
  summary:
    'Besides series, the chart title and the legend items accept a tooltip of their own. Hovering the title or a legend entry shows the text set in title.tooltip and legend.item.tooltip.',
  section: 'Interactivity',
  tags: ['title.tooltip', 'legend.item.tooltip'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
