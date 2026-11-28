// g2 example: normalizeY: a percentage stacked area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "normalizeY: a percentage stacked area",
  summary:
    'Unemployment by industry as each industry\'s share of the total. stackY piles the areas and normalizeY scales every x to 100%.',
  section: "Transform",
  tags: ['normalizeY', 'stackY', 'area'],
  docs: [
    'repo/site/docs/manual/core/transform/normalizeY.en.md',
    'repo/site/docs/manual/core/transform/stackY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
