// mosaic-vgplot example: Cross-filtered flights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cross-filtered flights',
  summary:
    'Over 200,000 flight records as two histograms, arrival delay and departure hour. Brushing either one re-counts the other in DuckDB, so you can see delayed flights leave later in the day.',
  section: 'Highlights',
  tags: ['rectY', 'bin', 'count', 'intervalX', 'Selection.crossfilter', 'filterBy', 'loadParquet', 'vconcat'],
  docs: [
    'repo/docs/what-is-mosaic/index.md',
    'repo/docs/api/vgplot/interactors.md',
    'repo/docs/api/core/selection.md',
    'repo/docs/api/sql/data-loading.md',
    'repo/docs/api/vgplot/marks.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
