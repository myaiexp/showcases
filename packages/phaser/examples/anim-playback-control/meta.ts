// phaser example: Pause, time scale and stop
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pause, time scale and stop',
  summary:
    'Per-sprite and global controls steer animation speed and playback: anims.timeScale, anims.pause and resume, globalTimeScale for every sprite, and stopAfterRepeat. A controller steps through them on a timer.',
  section: 'Animations',
  tags: ['anims.pause', 'anims.resume', 'timeScale', 'globalTimeScale', 'stopAfterRepeat', 'stop'],
  docs: ['repo/skills/animations/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
