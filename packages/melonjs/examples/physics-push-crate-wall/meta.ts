// melonjs example: Dynamic against dynamic: pushing a crate against a wall
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dynamic against dynamic: pushing a crate against a wall',
  summary:
    'A hero walks into a crate that rests against a static wall. The built-in solver is position based: the immovable contact wins the step, so the crate stops dead at the wall instead of being driven through it.',
  section: 'Physics',
  tags: ['bodyDef type dynamic', 'type static', 'body.setVelocity', 'collisionType', 'built-in solver'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
