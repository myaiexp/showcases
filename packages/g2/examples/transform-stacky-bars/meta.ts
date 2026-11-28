// g2 example: stackY: stacked bars
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "stackY: stacked bars",
  summary:
    'Population by age group stacked into one bar per year. groupX sums the rows first, then stackY lays the groups on top of each other.',
  section: "Transform",
  tags: ['stackY', 'groupX', 'filter', 'sortX', 'interval'],
  docs: [
    'repo/site/docs/manual/core/transform/stackY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
