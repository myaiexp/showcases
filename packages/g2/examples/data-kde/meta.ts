// g2 example: Density curves from kde
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Density curves from kde",
  summary:
    'Iris measurements turned into a density per feature and species. The kde transform returns arrays of positions and densities, and the density mark draws them as shapes sized by density.',
  section: "Data",
  tags: ['data', 'transform', 'kde', 'density', 'groupBy', 'size'],
  docs: [
    'repo/site/docs/manual/core/data/kde.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
