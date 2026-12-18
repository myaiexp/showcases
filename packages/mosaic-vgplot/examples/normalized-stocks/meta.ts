// mosaic-vgplot example: Normalized stocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Normalized stocks',
  summary:
    'Four stocks re-based to the day under the pointer: nearestX writes a Param, and a SQL window expression reading that Param divides every close by the close on that day.',
  section: 'Highlights',
  tags: ['Param.value', 'nearestX', 'sql', 'lineY', 'ruleX', 'colorLegend', 'yScale', 'optimize'],
  docs: [
    'repo/docs/what-is-mosaic/index.md',
    'repo/docs/core/index.md',
    'repo/docs/api/core/param.md',
    'repo/docs/api/vgplot/interactors.md',
    'repo/docs/api/sql/expressions.md',
    'repo/docs/api/vgplot/legends.md',
    'repo/docs/api/vgplot/marks.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
