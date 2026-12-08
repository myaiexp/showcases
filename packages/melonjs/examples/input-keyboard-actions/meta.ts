// melonjs example: Keyboard: bindKey to named actions, polled in update
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keyboard: bindKey to named actions, polled in update',
  summary:
    'Arrow keys and WASD are bound to the actions left, right, up and down, and the hero polls isKeyPressed each frame. Cards drive the same actions with triggerKeyEvent.',
  section: 'Input',
  tags: ['input.bindKey', 'input.isKeyPressed', 'input.KEY', 'input.triggerKeyEvent', 'Sprite.update'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
