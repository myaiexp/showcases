// charming example: Flocking boids
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flocking boids',
  summary:
    'A flock built on Charming Vector: each boid sums separation, alignment and cohesion forces with vec.add, sub, mag, div and clamp, and turns away from the pointer. The frame is one flow: cm.each steps the physics for every datum, a group per boid translates and rotates to vec.angle(), and a triangle inside it is the bird.',
  section: 'Highlights',
  tags: ['cm.vec', 'vecRandom', 'vecSub', 'vec.clamp', 'vec.mag', 'vec.angle', 'cm.each', 'cm.group', 'cm.triangle'],
  docs: ['repo/docs/vector.md', 'repo/docs/process.md', 'repo/docs/shape.md', 'repo/docs/flow.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
