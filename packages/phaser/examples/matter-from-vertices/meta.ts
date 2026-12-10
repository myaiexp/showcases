// phaser example: Matter: Concave Shapes From Vertices
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Concave Shapes From Vertices',
  summary:
    'matter.add.fromVertices turns a vertex string into a body, and concave outlines such as an L, an arrow and a star are decomposed automatically into convex parts. They pile up on the floor with debug fill.',
  section: 'Matter Physics',
  tags: ['matter.add.fromVertices', 'vertex string', 'concave', 'isStatic'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
