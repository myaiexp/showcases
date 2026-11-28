// g2 example: Quantile scale heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Quantile scale heatmap",
  summary:
    'Salaries grouped into three equal-sized classes by a quantile scale: each color covers the same number of cells, however far apart the values are.',
  section: "Scale",
  tags: ['scale', 'quantile', 'cell', 'range', 'color'],
  docs: [
    'repo/site/docs/manual/core/scale/quantile.en.md',
    'repo/site/docs/manual/core/scale/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
