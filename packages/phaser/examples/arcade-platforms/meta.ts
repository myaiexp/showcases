// phaser example: Arcade: Static Platforms and Colliders
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: Static Platforms and Colliders',
  summary:
    'A static group holds the platforms, a persistent collider keeps a little runner on them, and the runner walks and jumps from ledge to ledge under simple AI.',
  section: 'Arcade Physics',
  tags: ['physics.add.staticGroup', 'physics.add.collider', 'body.blocked', 'setVelocityX', 'setVelocityY'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
