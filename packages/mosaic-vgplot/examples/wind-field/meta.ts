// mosaic-vgplot example: Wind field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Wind field',
  summary:
    'Wind over a grid of 4,800 points as arrows: DuckDB turns each u/v pair into an angle and a speed, and a slider Param scales every arrow by re-running the query.',
  section: 'Highlights',
  tags: ['vector', 'rotate', 'length', 'sql', 'Param.value', 'slider', 'lengthScale', 'colorScale', 'colorLegend'],
  docs: [
    'repo/docs/api/vgplot/marks.md',
    'repo/docs/api/vgplot/attributes.md',
    'repo/docs/api/sql/expressions.md',
    'repo/docs/api/core/param.md',
    'repo/docs/api/inputs/slider.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
