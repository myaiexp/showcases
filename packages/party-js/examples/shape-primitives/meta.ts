// party-js example: Built-in shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Built-in shapes',
  summary:
    'Square, circle, star and polygon as shape objects. Each is drawn into a 1 by 1 box scaled to the particle size and turns in the screen plane.',
  section: 'Shapes',
  tags: ['ParticleShape', 'SquareShape', 'CircleShape', 'StarShape', 'PolygonShape'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/shapes/shape.ts',
    'repo/src/shapes/circle.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
