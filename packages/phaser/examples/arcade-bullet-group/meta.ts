// phaser example: Arcade: Bullet Group and Pooling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: Bullet Group and Pooling',
  summary:
    'A turret fires from a physics group with maxSize 12. group.get reuses inactive bullets, velocityFromRotation aims them, and bullets that leave the screen are disabled and returned to the pool.',
  section: 'Arcade Physics',
  tags: ['physics.add.group', 'maxSize', 'group.get', 'velocityFromRotation', 'killAndHide', 'disableBody'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
