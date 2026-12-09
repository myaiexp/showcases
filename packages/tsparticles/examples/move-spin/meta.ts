// tsparticles example: Spin around a point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spin around a point',
  summary:
    'spin turns each particle around spin.position, a point given in percent of the canvas. acceleration makes the ring widen, and it turns back when it reaches half the canvas.',
  section: 'Movement',
  tags: ['particles.move.spin', 'move.spin.acceleration', 'move.spin.position'],
  docs: ['repo/markdown/Options/Particles/Move.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
