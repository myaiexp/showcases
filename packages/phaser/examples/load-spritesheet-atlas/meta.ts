// phaser example: Sprite sheet and atlas loading
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sprite sheet and atlas loading',
  summary:
    'Both image formats loaded in preload, from pictures drawn on canvases: load.spritesheet cuts a strip into equal frames, and load.atlas reads named frames from a JSON object given in place of a URL. Each feeds an animation.',
  section: 'Loading Assets',
  tags: ['load.spritesheet', 'load.atlas', 'frameWidth', 'frameHeight', 'atlas JSON object', 'anims.generateFrameNames'],
  docs: ['repo/skills/loading-assets/SKILL.md', 'repo/skills/animations/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
