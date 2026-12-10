// phaser example: Seeded random numbers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seeded random numbers',
  summary:
    'A RandomDataGenerator built from a seed always gives the same sequence. Two panels use the same seed and draw identical constellations, and a third with another seed differs; saving and restoring rnd.state() repeats a run.',
  section: 'Geometry and Math',
  tags: ['Math.RandomDataGenerator', 'rnd.state', 'rnd.pick', 'rnd.realInRange', 'rnd.sow'],
  docs: ['repo/skills/geometry-and-math/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
