// pts example: Seeded Random
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seeded Random',
  summary:
    'Num.seed is called before each draw, so the same seed word always gives the same points and colours from Create.distributeRandom and Num.random. Change the seed and the picture changes.',
  section: 'Create',
  tags: ['Num.seed', 'Num.random', 'Create.distributeRandom'],
  docs: ['repo/docs.md', 'repo/src/Num.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
