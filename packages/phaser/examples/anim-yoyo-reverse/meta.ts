// phaser example: Yoyo and reverse playback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Yoyo and reverse playback',
  summary:
    'yoyo plays an animation forward then backward, repeatDelay pauses between cycles, playReverse starts from the last frame, and anims.reverse flips direction mid-play. Four attack blobs show the four.',
  section: 'Animations',
  tags: ['yoyo', 'repeatDelay', 'playReverse', 'anims.reverse', 'anims.forward'],
  docs: ['repo/skills/animations/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
