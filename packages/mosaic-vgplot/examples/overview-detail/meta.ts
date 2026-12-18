// mosaic-vgplot example: Overview and detail
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Overview and detail',
  summary:
    'A 50,000-point random walk drawn twice. Brushing the overview filters the detail chart, which zooms to the brushed range; both areas use M4 sampling, so only a few points per pixel ever leave DuckDB.',
  section: 'Highlights',
  tags: ['areaY', 'intervalX', 'filterBy', 'Fixed', 'M4', 'vconcat'],
  docs: ['repo/docs/what-is-mosaic/index.md', 'repo/docs/vgplot/index.md', 'repo/docs/api/vgplot/marks.md', 'repo/docs/api/vgplot/interactors.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
