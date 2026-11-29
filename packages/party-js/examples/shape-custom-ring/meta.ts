// party-js example: Custom draw: thinning ring
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom draw: thinning ring',
  summary:
    'A custom shape that receives the particle: each ring\'s line width shrinks as particle.age approaches its lifetime.',
  section: 'Shapes',
  tags: ['CustomShape', 'draw', 'Particle'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/shapes/shape.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
