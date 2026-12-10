// phaser example: Matter: Collision Categories and Groups
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Collision Categories and Groups',
  summary:
    'Two kinds of ball use nextCategory and setCollidesWith so reds stop on the red shelf and blues on the blue one, and each falls through the other shelf. A third batch shares a negative collision group and never touches itself.',
  section: 'Matter Physics',
  tags: ['nextCategory', 'nextGroup', 'setCollisionCategory', 'setCollidesWith', 'setCollisionGroup'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
