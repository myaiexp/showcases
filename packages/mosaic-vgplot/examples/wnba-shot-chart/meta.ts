// mosaic-vgplot example: WNBA shot chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'WNBA shot chart',
  summary:
    'Every shot of the 2023 WNBA season binned into hexagons in DuckDB: hexagon size is how many shots, colour the average points they scored. A menu filled from the table narrows it to one team.',
  section: 'Highlights',
  tags: ['hexbin', 'binWidth', 'count', 'avg', 'menu', 'Selection.single', 'line', 'z', 'rClamp', 'aspectRatio'],
  docs: ['repo/docs/vgplot/index.md', 'repo/docs/api/vgplot/marks.md', 'repo/docs/api/inputs/menu.md', 'repo/docs/api/sql/aggregate-functions.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
