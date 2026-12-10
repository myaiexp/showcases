// phaser example: Edit animation frames at runtime
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Edit animation frames at runtime',
  summary:
    'anims.get returns the Animation object, whose frames can be added, inserted and removed while sprites are playing it. The animation grows from idle to run to attack frames and shrinks again.',
  section: 'Animations',
  tags: ['anim.addFrame', 'anim.removeFrameAt', 'anim.frames', 'anims.get', 'toJSON'],
  docs: ['repo/skills/animations/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
