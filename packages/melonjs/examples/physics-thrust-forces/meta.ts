// melonjs example: Moving with forces: applyForce, frictionAir, maxVelocity and impulses
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Moving with forces: applyForce, frictionAir, maxVelocity and impulses',
  summary:
    'A ship with no gravity is pushed by applyForce while a key is held, damped by frictionAir and capped by maxVelocity, then kicked with applyImpulse. Positions are never written by hand, because the adapter would overwrite them.',
  section: 'Physics',
  tags: ['body.applyForce', 'body.applyImpulse', 'bodyDef.frictionAir', 'bodyDef.maxVelocity', 'bodyDef.gravityScale'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
