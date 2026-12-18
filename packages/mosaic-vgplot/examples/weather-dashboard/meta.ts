// mosaic-vgplot example: Seattle weather dashboard
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seattle weather dashboard',
  summary:
    'Four years of Seattle weather. Brushing the scatter plot filters the bar chart below it; clicking a bar or a legend entry filters the scatter plot, through two selections.',
  section: 'Highlights',
  tags: ['dot', 'barX', 'intervalX', 'toggleY', 'highlight', 'colorLegend', 'Selection.single', 'dateMonthDay', 'Fixed'],
  docs: [
    'repo/docs/what-is-mosaic/index.md',
    'repo/docs/api/vgplot/interactors.md',
    'repo/docs/api/vgplot/legends.md',
    'repo/docs/api/core/selection.md',
    'repo/docs/api/vgplot/attributes.md',
    'repo/docs/api/sql/date-functions.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
