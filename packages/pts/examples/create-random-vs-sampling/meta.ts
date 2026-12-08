// pts example: Random Versus Blue Noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Random Versus Blue Noise',
  summary:
    'Two panes with the same number of points: Create.distributeRandom clumps and overlaps, while Create.sampling keeps every point a radius apart. Overlapping points are marked red and counted.',
  section: 'Create',
  tags: ['Create.distributeRandom', 'Create.sampling', 'Num.seed'],
  docs: ['repo/docs.md', 'repo/src/Create.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
