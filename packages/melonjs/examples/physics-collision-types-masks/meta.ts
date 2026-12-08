// melonjs example: Collision types and masks: who collides with whom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collision types and masks: who collides with whom',
  summary:
    'Solid balls and ghost balls fall in two columns onto a floor. Both collide with the world, but the ghosts leave out each other\'s type from their mask, so they pass through one another while the solid ones pile up.',
  section: 'Physics',
  tags: ['collision.types', 'collisionType', 'collisionMask', 'bodyDef', 'Ellipse'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
