// pts example: Flock Murmuration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flock Murmuration',
  summary:
    'A few hundred Boids from Create.flock follow separation, alignment and cohesion rules advanced by Flock.step, and are coloured by heading. The pointer scatters or draws them in by editing each Boid\'s velocity.',
  section: 'Highlights',
  tags: ['Create.flock', 'Flock.step', 'Boid.velocity', 'Boid.heading', 'FlockOptions', 'Num.seed'],
  docs: ['repo/docs.md', 'repo/src/Create.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
