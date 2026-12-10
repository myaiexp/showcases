// phaser example: Matter: Newton Cradle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Newton Cradle',
  summary:
    'matter.add.newtonsCradle builds a prebuilt composite of pendulum balls on constraints. Pulling the first ball sideways at the start sends the impulse through the row and back, shown with debug outlines.',
  section: 'Matter Physics',
  tags: ['matter.add.newtonsCradle', 'constraint', 'restitution', 'frictionAir'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
