// melonjs example: Per-frame delays, pause, play and stop
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Per-frame delays, pause, play and stop',
  summary:
    'A coin spins with a frame list of { name, delay } objects, so the edge-on frame lingers. pause freezes the current frame, play resumes, and stop rewinds to the first one.',
  section: 'Sprites and animation',
  tags: ['Sprite.addAnimation', 'Sprite.pause', 'Sprite.play', 'Sprite.stop', 'getCurrentAnimationFrame', 'setAnimationFrame'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-sprites-and-animation/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
