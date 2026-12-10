// phaser example: Matter: Chain of Constraints
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Chain of Constraints',
  summary:
    'matter.add.chain links a row of circles with constraints, and worldConstraint pins the first link to a point in the world. The chain swings as a rope, with the joints drawn by debug.',
  section: 'Matter Physics',
  tags: ['matter.add.chain', 'worldConstraint', 'matter.add.stack', 'constraint', 'showJoint'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
