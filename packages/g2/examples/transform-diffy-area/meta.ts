// g2 example: diffY: the gap between two series
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "diffY: the gap between two series",
  summary:
    'Two cities\' temperatures with the area between them shaded. diffY makes the area run from one series to the other, instead of from the baseline.',
  section: "Transform",
  tags: ['diffY', 'fold', 'area', 'groupBy'],
  docs: [
    'repo/site/docs/manual/core/transform/diffY.en.md',
    'repo/site/docs/manual/core/data/fold.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
