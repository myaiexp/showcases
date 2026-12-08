// melonjs example: Sensors: bodies that detect without pushing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sensors: bodies that detect without pushing',
  summary:
    'A hero drifts through a row of coins. Each coin is a static body with isSensor, so it reports contact through onCollisionStart without blocking anything, and removes itself with removeChild.',
  section: 'Physics',
  tags: ['bodyDef.isSensor', 'onCollisionStart', 'Container.removeChild', 'setVelocity', 'gravityScale'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
