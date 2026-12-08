// melonjs example: Animation options: loop, next, onComplete and onFrame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Animation options: loop, next, onComplete and onFrame',
  summary:
    'setCurrentAnimation takes an options object. The hit animation plays once, calls onComplete and chains to idle, and onFrame reports every frame the walk reaches, as a footstep counter would.',
  section: 'Sprites and animation',
  tags: ['Sprite.setCurrentAnimation', 'loop', 'next', 'onComplete', 'onFrame', 'onended', 'Sprite.addAnimation'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
