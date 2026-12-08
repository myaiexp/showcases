// melonjs example: Sprite animations: addAnimation, setCurrentAnimation, speed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sprite animations: addAnimation, setCurrentAnimation, speed',
  summary:
    'A hero sheet is cut into frames by framewidth and frameheight, and four named animations are made from frame indices. The select switches between them, and re-adding an animation with a new delay changes its speed on the fly.',
  section: 'Sprites and animation',
  tags: ['Sprite', 'framewidth', 'frameheight', 'addAnimation', 'setCurrentAnimation', 'isCurrentAnimation', 'getAnimationNames'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
