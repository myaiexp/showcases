// melonjs example: Platformer: SAT bodies, double jump, coins and a following camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Platformer: SAT bodies, double jump, coins and a following camera',
  summary:
    'A small side-scroller on the built-in physics: static ledges and a dynamic hero declared with bodyDef, a double jump gated on adapter.isGrounded(), sensor coins collected in onCollisionStart, a floating score, and a camera that follows inside the level bounds. Cards drive the keys with input.triggerKeyEvent.',
  section: 'Highlights',
  tags: ['bodyDef', 'isGrounded', 'setVelocity', 'isSensor', 'onCollisionStart', 'collision.types', 'viewport.follow', 'viewport.setBounds', 'input.bindKey', 'triggerKeyEvent', 'floating'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-physics/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-input/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-testing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
