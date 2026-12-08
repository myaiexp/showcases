// melonjs example: Jumping with isGrounded: a second jump counted in the game
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Jumping with isGrounded: a second jump counted in the game',
  summary:
    'A hero runs and jumps on static platforms. adapter.isGrounded is the whole test for may jump, and a counter of jumps left gives a double jump. The jump action is bound with the lock so one press is one jump.',
  section: 'Physics',
  tags: ['adapter.isGrounded', 'body.setVelocity', 'body.getVelocity', 'input.bindKey', 'bodyDef.maxVelocity'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
