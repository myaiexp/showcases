// phaser example: Animation from a sprite sheet
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Animation from a sprite sheet',
  summary:
    'A sprite sheet drawn on a canvas is cut into numbered frames, anims.create builds three animations from frame ranges, and sprite.play runs them at different frame rates.',
  section: 'Animations',
  tags: ['anims.create', 'generateFrameNumbers', 'frameRate', 'repeat', 'sprite.play'],
  docs: ['repo/skills/animations/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
