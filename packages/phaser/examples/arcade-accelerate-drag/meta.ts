// phaser example: Arcade: Acceleration, Drag and Max Speed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: Acceleration, Drag and Max Speed',
  summary:
    'A ship accelerates toward the pointer with physics.accelerateToObject style steering, while setDrag slows it when nothing pushes, and setMaxVelocity caps its speed. The pointer is scripted in cards.',
  section: 'Arcade Physics',
  tags: ['setAcceleration', 'setDrag', 'setMaxVelocity', 'accelerateTo', 'body.speed'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
