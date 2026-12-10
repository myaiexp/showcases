// phaser example: Per-frame duration and update events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Per-frame duration and update events',
  summary:
    'Frames in an animation config can carry their own duration, added to the base frame time. This attack holds its biggest spike for a long beat, and animationupdate lights the frame strip as each one shows.',
  section: 'Animations',
  tags: ['frames duration', 'animationupdate', 'frame.index', 'anims.create'],
  docs: ['repo/skills/animations/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
