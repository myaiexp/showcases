// mosaic-vgplot example: Flight delay density
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flight delay density',
  summary:
    'All 231,083 flights as a smoothed heatmap of arrival delay against departure hour, and a distance histogram. A 2D brush on the heatmap and a 1D brush on the histogram cross-filter each other.',
  section: 'Highlights',
  tags: ['heatmap', 'density', 'bandwidth', 'intervalXY', 'intervalX', 'Selection.crossfilter', 'colorScale', 'bin'],
  docs: [
    'repo/docs/vgplot/index.md',
    'repo/docs/api/vgplot/marks.md',
    'repo/docs/api/vgplot/interactors.md',
    'repo/docs/api/core/selection.md',
    'repo/docs/api/vgplot/attributes.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
