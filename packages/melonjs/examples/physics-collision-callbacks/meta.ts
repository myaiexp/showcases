// melonjs example: Collision callbacks: onCollisionStart, Active and End
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collision callbacks: onCollisionStart, Active and End',
  summary:
    'A ball bounces on a pad and the three contact hooks are counted. Start and End fire once per contact, Active fires every step while it lasts, and Start flashes the pad.',
  section: 'Physics',
  tags: ['onCollisionStart', 'onCollisionActive', 'onCollisionEnd', 'CollisionResponse', 'bodyDef.restitution'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-events/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
