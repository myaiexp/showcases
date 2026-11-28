// g2 example: pack: one dot per passenger
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "pack: one dot per passenger",
  summary:
    'Titanic passengers as grids of dots, one panel per class, the survivors first. pack tiles the points to fill each panel; padding and direction change how.',
  section: "Transform",
  tags: ['pack', 'padding', 'direction', 'facetRect', 'sortBy'],
  docs: [
    'repo/site/docs/manual/core/transform/pack.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
