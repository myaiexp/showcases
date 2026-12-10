// phaser example: Matter: Car Composite
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Car Composite',
  summary:
    'matter.add.car makes a body with two wheels joined by axle constraints. The car drives over a bumpy ramp made of static polygons, with wheel angular velocity set each frame.',
  section: 'Matter Physics',
  tags: ['matter.add.car', 'setAngularVelocity', 'composite', 'fromVertices'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
